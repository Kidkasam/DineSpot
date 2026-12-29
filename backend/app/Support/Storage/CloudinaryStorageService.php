<?php

namespace App\Support\Storage;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use InvalidArgumentException;

/**
 * Uploads images straight to Cloudinary's signed Upload API.
 *
 * Cloud hosts wipe local disks on restart, so nothing is written to a Laravel
 * disk: PHP's temporary upload file is streamed to Cloudinary and only the
 * returned HTTPS URL is kept. Uses Laravel's HTTP client, so no extra SDK.
 *
 * @see https://cloudinary.com/documentation/image_upload_api_reference
 * @see https://cloudinary.com/documentation/authentication_signatures
 */
class CloudinaryStorageService
{
    /** @var list<string> */
    public const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    /** @var list<string> */
    public const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

    public const MAX_FILE_KILOBYTES = 5120;

    private const UPLOAD_ENDPOINT = 'https://api.cloudinary.com/v1_1/%s/image/upload';

    public function __construct(
        private readonly ?string $cloudName,
        private readonly ?string $apiKey,
        private readonly ?string $apiSecret,
        private readonly string $baseFolder = 'dinespot/places',
        private readonly int $timeoutSeconds = 20,
    ) {}

    public function isConfigured(): bool
    {
        return filled($this->cloudName) && filled($this->apiKey) && filled($this->apiSecret);
    }

    /**
     * Upload one image and return its delivery data.
     *
     * @param  string  $subFolder  Folder below the base folder, e.g. "12" for place 12.
     * @return array{url: string, public_id: string, width: int|null, height: int|null, bytes: int|null}
     *
     * @throws InvalidArgumentException when the file fails the MIME/size checks
     * @throws ImageUploadException when Cloudinary is not configured or rejects the upload
     */
    public function uploadImage(UploadedFile $file, string $subFolder = ''): array
    {
        $this->assertAcceptable($file);

        if (! $this->isConfigured()) {
            throw new ImageUploadException('Cloudinary credentials are not configured.');
        }

        $params = [
            'folder' => $this->folderFor($subFolder),
            'timestamp' => (string) time(),
        ];

        $stream = fopen($file->getRealPath(), 'rb');
        if ($stream === false) {
            throw new ImageUploadException('Uploaded file could not be read.');
        }

        try {
            $response = Http::timeout($this->timeoutSeconds)
                ->acceptJson()
                ->attach('file', $stream, 'upload.'.$file->guessExtension())
                ->post(sprintf(self::UPLOAD_ENDPOINT, rawurlencode((string) $this->cloudName)), [
                    ...$params,
                    'api_key' => $this->apiKey,
                    'signature' => $this->sign($params),
                ]);
        } catch (ConnectionException $e) {
            throw new ImageUploadException('Could not reach Cloudinary.', previous: $e);
        } finally {
            if (is_resource($stream)) {
                fclose($stream);
            }
        }

        $secureUrl = $response->json('secure_url');

        if ($response->failed() || ! is_string($secureUrl) || $secureUrl === '') {
            Log::warning('Cloudinary upload failed', [
                'status' => $response->status(),
                'error' => $response->json('error.message'),
            ]);

            throw new ImageUploadException('Cloudinary rejected the upload.');
        }

        return [
            'url' => $secureUrl,
            'public_id' => (string) $response->json('public_id'),
            'width' => $response->json('width'),
            'height' => $response->json('height'),
            'bytes' => $response->json('bytes'),
        ];
    }

    /**
     * Defence in depth on top of the FormRequest rules: check the real
     * content type (finfo), not the client-supplied header, and the size.
     */
    private function assertAcceptable(UploadedFile $file): void
    {
        if (! $file->isValid()) {
            throw new InvalidArgumentException('The image upload did not complete.');
        }

        if (! in_array($file->getMimeType(), self::ALLOWED_MIME_TYPES, true)) {
            throw new InvalidArgumentException('Only JPEG, PNG or WebP images are allowed.');
        }

        if ($file->getSize() > self::MAX_FILE_KILOBYTES * 1024) {
            throw new InvalidArgumentException('The image may not be larger than 5 MB.');
        }
    }

    private function folderFor(string $subFolder): string
    {
        $subFolder = trim(preg_replace('/[^A-Za-z0-9_\-\/]/', '', $subFolder) ?? '', '/');

        return $subFolder === '' ? $this->baseFolder : $this->baseFolder.'/'.$subFolder;
    }

    /**
     * Cloudinary signature: SHA-1 of the alphabetically sorted "key=value"
     * pairs joined with "&", followed by the API secret.
     *
     * @param  array<string, scalar>  $params
     */
    private function sign(array $params): string
    {
        ksort($params);

        $toSign = collect($params)
            ->map(fn ($value, $key) => $key.'='.$value)
            ->implode('&');

        return sha1($toSign.$this->apiSecret);
    }
}

<?php

namespace App\Modules\Place\Actions;

use App\Modules\Place\Models\Place;
use App\Modules\Place\Models\PlaceImage;
use App\Modules\Place\Services\PlaceSearchCacheInvalidator;
use App\Support\Storage\CloudinaryStorageService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;

class UploadPlaceImageAction
{
    public function __construct(
        private readonly CloudinaryStorageService $storage,
        private readonly PlaceSearchCacheInvalidator $searchCache,
    ) {}

    /**
     * Upload to Cloudinary first (network call outside the DB transaction),
     * then record the URL. The first photo of a place becomes its cover;
     * marking a new cover clears the previous one.
     *
     * @throws ValidationException when the file fails the storage checks
     */
    public function execute(Place $place, UploadedFile $file, bool $isCover = false, ?int $displayOrder = null): PlaceImage
    {
        try {
            $uploaded = $this->storage->uploadImage($file, (string) $place->id);
        } catch (InvalidArgumentException $e) {
            throw ValidationException::withMessages(['image' => $e->getMessage()]);
        }

        $image = DB::transaction(function () use ($place, $uploaded, $isCover, $displayOrder) {
            $makeCover = $isCover || ! $place->images()->exists();

            if ($makeCover) {
                $place->images()->where('is_cover', true)->update(['is_cover' => false]);
            }

            return $place->images()->create([
                'image_url' => $uploaded['url'],
                'is_cover' => $makeCover,
                'display_order' => $displayOrder ?? ((int) $place->images()->reorder()->max('display_order')) + 1,
            ]);
        });

        // The has_photo search filter depends on images.
        $this->searchCache->flushAfterCommit();

        return $image;
    }
}

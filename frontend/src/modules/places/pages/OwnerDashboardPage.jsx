import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, ImagePlus, Loader2, Plus, Save } from 'lucide-react';
import ErrorBanner from '../../../shared/ui/ErrorBanner';
import LeafletMap from '../../../shared/map/LeafletMap';
import { DAY_NAMES, DISPLAY_DAY_ORDER } from '../../../shared/utils/formatHours';
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  createMenuItem,
  createMenuSection,
  createPlace,
  getPlace,
  updateHours,
  updateMenuItem,
  updatePlace,
  uploadPlaceImage,
} from '../api/placesApi';
import { formatPrice } from '../components/MenuList';

const inputClass =
  'mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:bg-stone-100';
/** Same look as inputClass but sized by the caller (no block / w-full). */
const compactInputClass =
  'rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:bg-stone-100';
const labelClass = 'block text-sm font-medium text-stone-700';
const primaryButton =
  'inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60';

/** Turn an axios error into { message, fields } for forms. */
function describeError(err) {
  const status = err.response?.status;
  if (status === 403) return { message: 'You can only edit venues you own.', fields: {} };
  if (status === 422) {
    return {
      message: err.response.data?.message || 'Please fix the highlighted fields.',
      fields: err.response.data?.errors || {},
    };
  }
  return { message: err.friendlyMessage || 'Something went wrong. Please try again.', fields: {} };
}

function FieldError({ errors, name }) {
  const message = errors?.[name]?.[0];
  return message ? <p className="mt-1 text-xs text-red-600">{message}</p> : null;
}

function SavedNote({ show, text = 'Saved' }) {
  return show ? (
    <span className="inline-flex items-center gap-1 text-sm text-emerald-700" role="status">
      <CheckCircle2 className="h-4 w-4" />
      {text}
    </span>
  ) : null;
}

function Card({ title, description, children }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-stone-600">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/* ---------------------------------------------------------------- Details */

function DetailsForm({ place, onSaved }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: place?.name || '',
    address: place?.address || '',
    phone: place?.phone || '',
    website: place?.website || '',
    latitude: place?.latitude ?? '',
    longitude: place?.longitude ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState({ message: '', fields: {} });

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));
  const lat = Number.parseFloat(form.latitude);
  const lng = Number.parseFloat(form.longitude);
  const hasPoint = Number.isFinite(lat) && Number.isFinite(lng);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError({ message: '', fields: {} });

    const payload = {
      name: form.name.trim(),
      address: form.address.trim() || null,
      phone: form.phone.trim() || null,
      website: form.website.trim() || null,
      latitude: hasPoint ? lat : null,
      longitude: hasPoint ? lng : null,
    };

    try {
      if (place) {
        onSaved(await updatePlace(place.slug, payload));
        setSaved(true);
      } else {
        const created = await createPlace(payload);
        navigate(`/owner/places/${created.slug}`, { replace: true });
      }
    } catch (err) {
      setError(describeError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {error.message && <ErrorBanner message={error.message} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="place-name" className={labelClass}>
            Venue name
          </label>
          <input id="place-name" className={inputClass} value={form.name} onChange={set('name')} required maxLength={150} />
          <FieldError errors={error.fields} name="name" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="place-address" className={labelClass}>
            Address
          </label>
          <input id="place-address" className={inputClass} value={form.address} onChange={set('address')} maxLength={500} />
          <FieldError errors={error.fields} name="address" />
        </div>
        <div>
          <label htmlFor="place-phone" className={labelClass}>
            Phone
          </label>
          <input
            id="place-phone"
            type="tel"
            className={inputClass}
            value={form.phone}
            onChange={set('phone')}
            placeholder="+251 ..."
          />
          <FieldError errors={error.fields} name="phone" />
        </div>
        <div>
          <label htmlFor="place-website" className={labelClass}>
            Website
          </label>
          <input
            id="place-website"
            type="url"
            className={inputClass}
            value={form.website}
            onChange={set('website')}
            placeholder="https://"
          />
          <FieldError errors={error.fields} name="website" />
        </div>
      </div>

      <div>
        <p className={labelClass}>Location</p>
        <p className="text-xs text-stone-500">Click the map to drop the venue pin, or type the coordinates.</p>
        <LeafletMap
          className="mt-2 h-64 w-full sm:h-72"
          center={hasPoint ? [lat, lng] : undefined}
          zoom={hasPoint ? 16 : undefined}
          droppedPin={hasPoint ? { lat, lng } : null}
          onPinDrop={(point) =>
            setForm((f) => ({ ...f, latitude: point.lat.toFixed(7), longitude: point.lng.toFixed(7) }))
          }
          ariaLabel="Pick the venue location"
        />
        <div className="mt-3 grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="place-lat" className={labelClass}>
              Latitude
            </label>
            <input id="place-lat" inputMode="decimal" className={inputClass} value={form.latitude} onChange={set('latitude')} />
            <FieldError errors={error.fields} name="latitude" />
          </div>
          <div>
            <label htmlFor="place-lng" className={labelClass}>
              Longitude
            </label>
            <input id="place-lng" inputMode="decimal" className={inputClass} value={form.longitude} onChange={set('longitude')} />
            <FieldError errors={error.fields} name="longitude" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={primaryButton} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {place ? 'Save details' : 'Create venue'}
        </button>
        <SavedNote show={saved} />
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ Hours */

function toFormRows(hours = []) {
  const byDay = new Map(hours.map((row) => [Number(row.day_of_week), row]));
  // Days without data start empty (not "closed") so nothing is invented on save.
  return DISPLAY_DAY_ORDER.map((day) => {
    const row = byDay.get(day);
    return {
      day_of_week: day,
      is_closed: row?.is_closed ?? false,
      opens_at: row?.opens_at || '',
      closes_at: row?.closes_at || '',
    };
  });
}

function HoursForm({ place, onSaved }) {
  const [rows, setRows] = useState(() => toFormRows(place.hours));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState({ message: '', fields: {} });

  const update = (day, patch) =>
    setRows((current) => current.map((row) => (row.day_of_week === day ? { ...row, ...patch } : row)));

  const submit = async (event) => {
    event.preventDefault();
    setSaved(false);

    const missing = rows.filter((row) => !row.is_closed && (!row.opens_at || !row.closes_at));
    if (missing.length) {
      setError({
        message: `Add opening and closing times or mark closed: ${missing.map((r) => DAY_NAMES[r.day_of_week]).join(', ')}.`,
        fields: {},
      });
      return;
    }

    setSaving(true);
    setError({ message: '', fields: {} });
    try {
      const payload = rows.map((row) => ({
        day_of_week: row.day_of_week,
        is_closed: row.is_closed,
        opens_at: row.is_closed ? null : row.opens_at,
        closes_at: row.is_closed ? null : row.closes_at,
      }));
      const { hours } = await updateHours(place.slug, payload);
      onSaved(hours);
      setSaved(true);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {error.message && <ErrorBanner message={error.message} />}

      <ul className="divide-y divide-stone-100">
        {rows.map((row) => {
          const overnight = !row.is_closed && row.opens_at && row.closes_at && row.closes_at < row.opens_at;
          const allDay = !row.is_closed && row.opens_at && row.opens_at === row.closes_at;
          return (
            <li key={row.day_of_week} className="grid grid-cols-2 items-center gap-3 py-3 sm:grid-cols-[8rem_7rem_1fr]">
              <span className="text-sm font-medium text-stone-900">{DAY_NAMES[row.day_of_week]}</span>
              <label className="flex items-center gap-2 text-sm text-stone-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-stone-300 text-brand-600 focus:ring-brand-500"
                  checked={row.is_closed}
                  onChange={(e) => update(row.day_of_week, { is_closed: e.target.checked })}
                />
                Closed
              </label>
              <div className="col-span-2 flex flex-wrap items-center gap-2 sm:col-span-1">
                <div className="flex w-full items-center gap-2 sm:w-auto">
                  <input
                    type="time"
                    aria-label={`${DAY_NAMES[row.day_of_week]} opens at`}
                    className={`${compactInputClass} min-w-0 flex-1 sm:w-32 sm:flex-none`}
                    value={row.opens_at}
                    disabled={row.is_closed}
                    onChange={(e) => update(row.day_of_week, { opens_at: e.target.value })}
                  />
                  <span className="text-stone-400">–</span>
                  <input
                    type="time"
                    aria-label={`${DAY_NAMES[row.day_of_week]} closes at`}
                    className={`${compactInputClass} min-w-0 flex-1 sm:w-32 sm:flex-none`}
                    value={row.closes_at}
                    disabled={row.is_closed}
                    onChange={(e) => update(row.day_of_week, { closes_at: e.target.value })}
                  />
                </div>
                {overnight && <span className="text-xs text-amber-700">closes next day</span>}
                {allDay && <span className="text-xs text-emerald-700">open 24 hours</span>}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-stone-500">
        Addis Ababa time (UTC+3). A closing time earlier than the opening time means the shift ends after midnight
        (e.g. 18:00 – 02:00). The same time for both means open 24 hours.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={primaryButton} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save hours
        </button>
        <SavedNote show={saved} />
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------- Menu */

function MenuEditor({ place, onSectionsChange }) {
  const sections = place.menu_sections || [];
  const [sectionName, setSectionName] = useState('');
  const [item, setItem] = useState({ menu_section_id: '', name: '', price: '', description: '', is_available: true });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState({ message: '', fields: {} });

  const selectedSectionId = item.menu_section_id || sections[0]?.id || '';

  const replaceItem = (updated) =>
    onSectionsChange(
      sections.map((section) =>
        section.id === updated.menu_section_id
          ? { ...section, items: section.items.map((i) => (i.id === updated.id ? updated : i)) }
          : section
      )
    );

  const addSection = async (event) => {
    event.preventDefault();
    if (!sectionName.trim()) return;
    setBusy(true);
    setError({ message: '', fields: {} });
    try {
      const section = await createMenuSection(place.slug, { name: sectionName.trim() });
      onSectionsChange([...sections, { ...section, items: section.items || [] }]);
      setSectionName('');
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const addItem = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError({ message: '', fields: {} });
    try {
      const created = await createMenuItem(place.slug, {
        menu_section_id: Number(selectedSectionId),
        name: item.name.trim(),
        price: item.price === '' ? null : Number(item.price),
        description: item.description.trim() || null,
        is_available: item.is_available,
      });
      onSectionsChange(
        sections.map((section) =>
          section.id === created.menu_section_id ? { ...section, items: [...(section.items || []), created] } : section
        )
      );
      setItem((current) => ({ ...current, name: '', price: '', description: '' }));
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const patchItem = async (menuItem, patch) => {
    setError({ message: '', fields: {} });
    try {
      replaceItem(await updateMenuItem(place.slug, menuItem.id, patch));
    } catch (err) {
      setError(describeError(err));
    }
  };

  return (
    <div className="space-y-6">
      {error.message && <ErrorBanner message={error.message} />}

      {sections.length === 0 ? (
        <p className="rounded-lg bg-stone-50 px-3 py-4 text-center text-sm text-stone-600">
          No menu sections yet. Start with one, e.g. “Breakfast” or “Hot Drinks”.
        </p>
      ) : (
        <div className="space-y-5">
          {sections.map((section) => (
            <div key={section.id}>
              <h3 className="border-b border-stone-200 pb-2 text-sm font-semibold uppercase tracking-wide text-stone-500">
                {section.name}
              </h3>
              {section.items?.length ? (
                <ul className="divide-y divide-stone-100">
                  {section.items.map((menuItem) => (
                    <MenuItemRow key={menuItem.id} item={menuItem} onPatch={(patch) => patchItem(menuItem, patch)} />
                  ))}
                </ul>
              ) : (
                <p className="py-3 text-sm text-stone-500">No items in this section yet.</p>
              )}
            </div>
          ))}
        </div>
      )}

      <form onSubmit={addSection} className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="new-section" className={labelClass}>
            New section
          </label>
          <input
            id="new-section"
            className={inputClass}
            value={sectionName}
            onChange={(e) => setSectionName(e.target.value)}
            maxLength={100}
            placeholder="e.g. Hot Drinks"
          />
          <FieldError errors={error.fields} name="name" />
        </div>
        <button type="submit" className={primaryButton} disabled={busy || !sectionName.trim()}>
          <Plus className="h-4 w-4" />
          Add section
        </button>
      </form>

      {sections.length > 0 && (
        <form onSubmit={addItem} className="space-y-3 rounded-lg border border-stone-200 p-4">
          <p className="text-sm font-semibold text-stone-900">Add menu item</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="item-section" className={labelClass}>
                Section
              </label>
              <select
                id="item-section"
                className={inputClass}
                value={selectedSectionId}
                onChange={(e) => setItem((c) => ({ ...c, menu_section_id: e.target.value }))}
              >
                {sections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.name}
                  </option>
                ))}
              </select>
              <FieldError errors={error.fields} name="menu_section_id" />
            </div>
            <div>
              <label htmlFor="item-price" className={labelClass}>
                Price (ETB)
              </label>
              <input
                id="item-price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                className={inputClass}
                value={item.price}
                onChange={(e) => setItem((c) => ({ ...c, price: e.target.value }))}
              />
              <FieldError errors={error.fields} name="price" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="item-name" className={labelClass}>
                Item name
              </label>
              <input
                id="item-name"
                className={inputClass}
                value={item.name}
                onChange={(e) => setItem((c) => ({ ...c, name: e.target.value }))}
                maxLength={150}
              />
              <FieldError errors={error.fields} name="name" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="item-description" className={labelClass}>
                Description (optional)
              </label>
              <textarea
                id="item-description"
                rows={2}
                className={inputClass}
                value={item.description}
                onChange={(e) => setItem((c) => ({ ...c, description: e.target.value }))}
                maxLength={1000}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-stone-300 text-brand-600 focus:ring-brand-500"
              checked={item.is_available}
              onChange={(e) => setItem((c) => ({ ...c, is_available: e.target.checked }))}
            />
            Available now
          </label>
          <button type="submit" className={primaryButton} disabled={busy || !item.name.trim() || item.price === ''}>
            <Plus className="h-4 w-4" />
            Add item
          </button>
        </form>
      )}
    </div>
  );
}

function MenuItemRow({ item, onPatch }) {
  const [price, setPrice] = useState(String(item.price));
  const priceChanged = Number(price) !== Number(item.price) && price !== '';

  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className={`break-words font-medium ${item.is_available ? 'text-stone-900' : 'text-stone-400 line-through'}`}>
          {item.name}
        </p>
        <p className="text-xs text-stone-500">{formatPrice(item.price)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          min="0"
          step="0.01"
          aria-label={`${item.name} price`}
          className={`${compactInputClass} w-28`}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <button
          type="button"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
          disabled={!priceChanged}
          onClick={() => onPatch({ price: Number(price) })}
        >
          Update price
        </button>
        <label className="flex items-center gap-2 text-sm text-stone-700">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-stone-300 text-brand-600 focus:ring-brand-500"
            checked={item.is_available}
            onChange={(e) => onPatch({ is_available: e.target.checked })}
          />
          Available
        </label>
      </div>
    </li>
  );
}

/* ----------------------------------------------------------------- Photos */

function PhotoManager({ place, onImagesChange }) {
  const images = place.images || [];
  const [file, setFile] = useState(null);
  const [isCover, setIsCover] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState({ message: '', fields: {} });

  const pick = (event) => {
    const selected = event.target.files?.[0] || null;
    setError({ message: '', fields: {} });
    if (selected && !ACCEPTED_IMAGE_TYPES.includes(selected.type)) {
      setError({ message: 'Only JPEG, PNG or WebP images are allowed.', fields: {} });
      setFile(null);
      return;
    }
    if (selected && selected.size > MAX_IMAGE_BYTES) {
      setError({ message: 'The image may not be larger than 5 MB.', fields: {} });
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const upload = async (event) => {
    event.preventDefault();
    if (!file) return;
    setUploading(true);
    setError({ message: '', fields: {} });
    try {
      const image = await uploadPlaceImage(place.slug, file, { isCover });
      const others = image.is_cover ? images.map((img) => ({ ...img, is_cover: false })) : images;
      onImagesChange([...others, image]);
      setFile(null);
      setIsCover(false);
      event.target.reset();
    } catch (err) {
      setError(describeError(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error.message && <ErrorBanner message={error.fields.image?.[0] || error.message} />}

      {images.length === 0 ? (
        <p className="rounded-lg bg-stone-50 px-3 py-4 text-center text-sm text-stone-600">No photos yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image) => (
            <li key={image.id} className="relative aspect-square overflow-hidden rounded-lg bg-stone-100">
              <img src={image.image_url} alt="" loading="lazy" className="h-full w-full object-cover" />
              {image.is_cover && (
                <span className="absolute left-2 top-2 rounded bg-stone-900/80 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  Cover
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={upload} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(',')}
          onChange={pick}
          className="block w-full text-sm text-stone-700 file:mr-3 file:rounded-lg file:border-0 file:bg-stone-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-stone-800 hover:file:bg-stone-200 sm:w-auto"
          aria-label="Choose a photo"
        />
        <label className="flex items-center gap-2 text-sm text-stone-700">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-stone-300 text-brand-600 focus:ring-brand-500"
            checked={isCover}
            onChange={(e) => setIsCover(e.target.checked)}
          />
          Use as cover
        </label>
        <button type="submit" className={primaryButton} disabled={!file || uploading}>
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          Upload
        </button>
      </form>
      <p className="text-xs text-stone-500">JPEG, PNG or WebP, up to 5 MB. Photos are stored on Cloudinary.</p>
    </div>
  );
}

/* ------------------------------------------------------------------- Page */

/**
 * Owner tools: /owner/places/new (create) and /owner/places/:slug (edit details,
 * 7-day hours, menu and photos). The API returns 403 for venues the user does not own.
 */
export default function OwnerDashboardPage() {
  const { slug } = useParams();
  const isCreate = !slug;
  const [place, setPlace] = useState(null);
  const [status, setStatus] = useState(isCreate ? 'ready' : 'loading');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isCreate) {
      setPlace(null);
      setStatus('ready');
      return undefined;
    }
    let cancelled = false;
    setStatus('loading');
    getPlace(slug)
      .then((data) => {
        if (!cancelled) {
          setPlace(data);
          setStatus('ready');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.status === 404 ? 'Venue not found.' : err.friendlyMessage || 'Unable to load venue.');
          setStatus('error');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [slug, isCreate]);

  const sections = useMemo(
    () => [
      { id: 'details', label: 'Details' },
      { id: 'hours', label: 'Hours' },
      { id: 'menu', label: 'Menu' },
      { id: 'photos', label: 'Photos' },
    ],
    []
  );

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center py-20 text-stone-500" aria-busy="true">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (status === 'error') return <ErrorBanner message={error} />;

  const merge = (patch) => setPlace((current) => ({ ...current, ...patch }));

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Owner dashboard</p>
          <h1 className="mt-1 break-words text-2xl font-bold text-stone-900">
            {isCreate ? 'List a new venue' : place.name}
          </h1>
        </div>
        {!isCreate && (
          <Link to={`/places/${place.slug}`} className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View public page →
          </Link>
        )}
      </header>

      {!isCreate && (
        <nav className="sticky top-16 z-30 -mx-4 overflow-x-auto border-b border-stone-200 bg-stone-50/95 px-4 backdrop-blur">
          <ul className="flex gap-5 text-sm font-medium">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="block py-3 text-stone-600 hover:text-stone-900">
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div id="details" className="scroll-mt-32">
        <Card title="Venue details" description="Name, contact details and map location shown on your public page.">
          <DetailsForm key={place?.slug || 'new'} place={place} onSaved={(updated) => merge(updated)} />
        </Card>
      </div>

      {!isCreate && (
        <>
          <div id="hours" className="scroll-mt-32">
            <Card title="Weekly hours" description="Set all 7 days. Diners see a live Open / Closed badge.">
              <HoursForm place={place} onSaved={(hours) => merge({ hours })} />
            </Card>
          </div>
          <div id="menu" className="scroll-mt-32">
            <Card title="Menu" description="Group items into sections, set prices and mark items unavailable.">
              <MenuEditor place={place} onSectionsChange={(menuSections) => merge({ menu_sections: menuSections })} />
            </Card>
          </div>
          <div id="photos" className="scroll-mt-32">
            <Card title="Photos" description="The cover photo appears at the top of your venue page.">
              <PhotoManager place={place} onImagesChange={(images) => merge({ images })} />
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

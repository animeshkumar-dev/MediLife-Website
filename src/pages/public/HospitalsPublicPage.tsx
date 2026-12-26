import React, { useMemo, useState } from 'react';
import { Building2, MapPin, PhoneCall, ExternalLink, Info } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { isGoogleMapsConfigured } from '@/config/env';
import { Badge, Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const CATEGORIES = ['All', 'Hospital', 'PHC / Clinic', 'Pharmacy', 'Blood Bank'] as const;

export function HospitalsDirectoryView({ embedded = false }: { embedded?: boolean }) {
  const { data } = useApp();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return data.partnerHospitals.filter((h) => {
      const catOk = category === 'All' || h.type === category;
      const q = search.trim().toLowerCase();
      const qOk =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.district.toLowerCase().includes(q) ||
        h.state.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [data.partnerHospitals, category, search]);

  const mapsQuery = encodeURIComponent(
    `${category === 'All' ? 'hospitals' : category} near ${search || 'Odisha India'}`
  );

  return (
    <div className={cn(!embedded && 'py-12 lg:py-16')}>
      <div className={cn(!embedded && 'container')}>
        {!embedded && (
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
              Healthcare Facility Directory
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#122628]">
              Nearby Hospitals, Clinics, Pharmacies & Blood Banks
            </h1>
            <p className="mt-2 text-sm text-[#445B5E]">
              MediLife never fabricates real-world hospital locations. Entries marked “(Reference)” are illustrative demo listings until Google Maps API credentials are configured.
            </p>
          </div>
        )}

        <div className="mb-6 rounded-xl border border-[#BCDCE1] bg-[#EFF7F8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-[#1B4246]">
            <Info className="h-4 w-4 text-[#0E6A79] shrink-0 mt-0.5" />
            <p>
              {isGoogleMapsConfigured ? (
                <span>Google Maps API key detected. Live facility search is enabled via Google Maps.</span>
              ) : (
                <span>
                  <strong>Google Maps API key not set.</strong> Add <code className="rounded bg-white px-1 py-0.5 border border-[#C9D8DB]">VITE_GOOGLE_MAPS_API_KEY</code> to <code className="rounded bg-white px-1 py-0.5 border border-[#C9D8DB]">.env</code> for embedded live maps. You can still search verified facilities directly on Google Maps.
                </span>
              )}
            </p>
          </div>
          <a
            href={`https://www.google.com/maps/search/${mapsQuery}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E6A79] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B3F2B] shrink-0"
          >
            Open Google Maps
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-xs font-medium transition-colors border',
                  category === cat
                    ? 'bg-[#0E6A79] text-white border-[#0E6A79]'
                    : 'bg-white text-[#364F52] border-[#C9D8DB] hover:bg-[#ECF4F5]'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="w-full md:w-72">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by district or name..."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E4F7F8] text-[#148E99] shrink-0">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#122628]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#597073] mt-0.5">{item.district}, {item.state}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant="teal">{item.type}</Badge>
                    {item.emergencyAvailable && <Badge variant="danger">Emergency</Badge>}
                  </div>
                </div>

                <p className="mt-3 flex items-start gap-2 text-xs text-[#445B5E]">
                  <MapPin className="h-3.5 w-3.5 text-[#0E6A79] shrink-0 mt-0.5" />
                  <span>{item.address}</span>
                </p>
                <p className="mt-1.5 flex items-center gap-2 text-xs text-[#445B5E]">
                  <PhoneCall className="h-3.5 w-3.5 text-[#0E6A79] shrink-0" />
                  <span>{item.phone}</span>
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.specialties.map((sp) => (
                    <span
                      key={sp}
                      className="rounded bg-[#ECF3F4] px-2 py-0.5 text-[11px] font-medium text-[#3A5357]"
                    >
                      {sp}
                    </span>
                  ))}
                </div>

                {item.notes && (
                  <p className="mt-3 text-[11px] text-[#667D80] border-t border-[#E7EFF0] pt-2.5">
                    {item.notes}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HospitalsPublicPage() {
  return <HospitalsDirectoryView />;
}

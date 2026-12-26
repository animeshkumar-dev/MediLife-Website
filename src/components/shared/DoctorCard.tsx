import React from 'react';
import { BadgeCheck, Clock, Globe2, IndianRupee, MapPin } from 'lucide-react';
import type { DoctorProfile } from '@/types';
import { UserAvatar } from './Brand';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/card';

export function DoctorCard({
  doctor,
  onViewProfile,
  onRequestConsultation,
}: {
  doctor: DoctorProfile;
  onViewProfile: () => void;
  onRequestConsultation?: () => void;
}) {
  const openDays = doctor.availability.filter((s) => s.enabled).length;

  return (
    <article className="flex flex-col rounded-xl border border-[#D8E4E6] bg-white p-5 shadow-card hover:border-[#B4CCD0] transition-colors">
      <div className="flex items-start gap-4">
        <UserAvatar name={doctor.fullName} src={doctor.avatarUrl} size="lg" className="h-16 w-16" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="font-display text-base font-bold text-[#122628] truncate">
              {doctor.fullName}
            </h3>
            {doctor.verificationStatus === 'verified' && (
              <Badge variant="success" className="text-[11px] px-1.5 py-0">
                <BadgeCheck className="h-3 w-3" />
                Verified
              </Badge>
            )}
          </div>
          <p className="text-sm font-medium text-[#0E6A79] mt-0.5">{doctor.specialization}</p>
          <p className="text-xs text-[#597073] mt-0.5 truncate">{doctor.qualification}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-y-2 gap-x-3 border-t border-[#E7EFF0] pt-4 text-xs text-[#445B5E]">
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#148E99] shrink-0" />
          <span>{doctor.experienceYears} yrs experience</span>
        </div>
        <div className="flex items-center gap-1.5">
          <IndianRupee className="h-3.5 w-3.5 text-[#148E99] shrink-0" />
          <span className="font-semibold text-[#122628]">₹{doctor.consultationFee}</span>
        </div>
        <div className="flex items-center gap-1.5 col-span-2">
          <Globe2 className="h-3.5 w-3.5 text-[#148E99] shrink-0" />
          <span className="truncate">{doctor.languages.join(', ')}</span>
        </div>
        <div className="flex items-center gap-1.5 col-span-2">
          <MapPin className="h-3.5 w-3.5 text-[#148E99] shrink-0" />
          <span className="truncate">
            {doctor.villageOrCity}, {doctor.state} · {openDays} days/week
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <Button variant="outline" size="sm" className="flex-1" onClick={onViewProfile}>
          View Profile
        </Button>
        {onRequestConsultation && (
          <Button
            size="sm"
            className="flex-1"
            disabled={!doctor.isAcceptingRequests}
            onClick={onRequestConsultation}
          >
            {doctor.isAcceptingRequests ? 'Request Consult' : 'Unavailable'}
          </Button>
        )}
      </div>
    </article>
  );
}

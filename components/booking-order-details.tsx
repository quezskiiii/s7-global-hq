"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  DONATE_LABELS,
  DONATE_OPTIONS,
  LOAD_SIZES,
  LOAD_SIZE_LABELS,
  REFERRAL_SOURCES,
  REFERRAL_SOURCE_LABELS,
  TIME_WINDOWS,
  TIME_WINDOW_LABELS,
} from "@/lib/order-capture";

/** Structured order-capture fields (items, access, contact, safety). */
export function BookingOrderDetails({ junk }: { junk: boolean }) {
  return (
    <div className="grid gap-4 rounded-lg border border-slate-800 p-4">
      <p className="text-sm font-bold text-slate-200">
        Job details — helps us quote flat, no surprises
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="bf-window">Preferred time window *</Label>
          <Select id="bf-window" name="timeWindow" required defaultValue="">
            <option value="" disabled>Pick a window</option>
            {TIME_WINDOWS.map((w) => (
              <option key={w} value={w}>{TIME_WINDOW_LABELS[w]}</option>
            ))}
          </Select>
        </div>
        {!junk && (
        <div className="grid gap-2">
          <Label htmlFor="bf-load">Load size *</Label>
          <Select id="bf-load" name="loadSize" required defaultValue="">
            <option value="" disabled>Pick closest</option>
            {LOAD_SIZES.map((l) => (
              <option key={l} value={l}>{LOAD_SIZE_LABELS[l]}</option>
            ))}
          </Select>
        </div>
        )}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="bf-items">
          {junk ? "Items to haul *" : "Items to move *"}
        </Label>
        <Textarea
          id="bf-items"
          name="items"
          required
          placeholder="Couch, mattress, dresser, 10 boxes… list everything"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="bf-heavy">Heavy items?</Label>
          <Input id="bf-heavy" name="heavyItems" placeholder="Piano, safe, fridge, hot tub… or none" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-haz">Hazardous items?</Label>
          <Input id="bf-haz" name="hazardousItems" placeholder="Paint, chemicals, propane, tires… or none" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-stairs">Stairs / elevator / long carry *</Label>
          <Input id="bf-stairs" name="stairsAccess" required placeholder="Ground floor, 2nd floor stairs, elevator…" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-parking">Parking / gate / access *</Label>
          <Input id="bf-parking" name="parkingGate" required placeholder="Driveway, street parking, gate code on arrival…" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-contact">Best contact time / text OK? *</Label>
          <Input id="bf-contact" name="bestContact" required placeholder="Text anytime, call after 5 PM…" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-pets">Pets on site?</Label>
          <Input id="bf-pets" name="pets" placeholder="Dog inside, will be put up… or none" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-onsite">Who will be on site? *</Label>
          <Input id="bf-onsite" name="onSitePerson" required placeholder="Name of person meeting the crew" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-onsite-phone">On-site phone *</Label>
          <Input id="bf-onsite-phone" name="onSitePhone" type="tel" required />
        </div>
        {junk && (
          <div className="grid gap-2">
            <Label htmlFor="bf-donate">Donate vs trash</Label>
            <Select id="bf-donate" name="donateVsTrash" defaultValue="trash-all">
              {DONATE_OPTIONS.map((d) => (
                <option key={d} value={d}>{DONATE_LABELS[d]}</option>
              ))}
            </Select>
          </div>
        )}
        <div className="grid gap-2">
          <Label htmlFor="bf-backup">Backup date (weather)</Label>
          <Input id="bf-backup" name="backupDate" type="date" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bf-referral">How did you hear about S7? *</Label>
          <Select id="bf-referral" name="referralSource" required defaultValue="">
            <option value="" disabled>Pick one</option>
            {REFERRAL_SOURCES.map((r) => (
              <option key={r} value={r}>{REFERRAL_SOURCE_LABELS[r]}</option>
            ))}
          </Select>
        </div>
      </div>
    </div>
  );
}

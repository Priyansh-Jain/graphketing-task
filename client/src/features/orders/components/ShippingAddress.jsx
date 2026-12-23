import { countryName } from '@/lib/countries';

/** A postal address written out the way it appears on a parcel. */
export function ShippingAddress({ address }) {
  return (
    <address className="text-sm not-italic leading-6 text-slate-700">
      <span className="font-medium text-slate-900">{address.fullName}</span>
      <br />
      {address.line1}
      {address.line2 && (
        <>
          <br />
          {address.line2}
        </>
      )}
      <br />
      {address.city}, {address.state} {address.postalCode}
      <br />
      {countryName(address.country)}
    </address>
  );
}

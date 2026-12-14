"use client";

import Image from "next/image";
import { useState } from "react";

// Prototype contacts use fictional numbers in the 555-01xx range.
const contacts = [
  { name: "Alex Morgan", phone: "+12025550101" },
  { name: "Amélie Martin", phone: "+12025550102" },
  { name: "Ben Park", phone: "+12025550103" },
  { name: "Jordan Lee", phone: "+12025550104", avatar: "5" },
  { name: "Leen Haddad", phone: "+12025550105", avatar: "leen" },
  { name: "Leo Santos", phone: "+12025550106" },
  { name: "Maya Chen", phone: "+12025550107", avatar: "2" },
  { name: "Nina Rossi", phone: "+12025550108" },
  { name: "Oliver Grant", phone: "+12025550109" },
  { name: "Priya Shah", phone: "+12025550110", avatar: "4" },
  { name: "Sam Kim", phone: "+12025550111", avatar: "3" },
  { name: "Tanya Ellis", phone: "+12025550112", avatar: "6" },
  { name: "Theo Nguyen", phone: "+12025550113" },
  { name: "Zoe Brooks", phone: "+12025550114" },
];

function searchKey(value: string) {
  return value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export default function InviteContacts({ message }: { message: string }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const filter = searchKey(query);
  const matches = contacts.filter(({ name }) => searchKey(name).includes(filter));

  function toggleContact(phone: string) {
    setSelected((phones) => phones.includes(phone)
      ? phones.filter((number) => number !== phone)
      : [...phones, phone]);
  }

  return (
    <div
      className="flex flex-col"
      style={{ height: "calc(var(--worm-device-height, 100dvh) * 0.9 - 76px - max(20px, env(safe-area-inset-bottom)))" }}
    >
      <label data-sheet-no-drag className="mb-3 flex h-11 shrink-0 items-center gap-2.5 rounded-2xl bg-black/[0.04] px-3.5 focus-within:ring-2 focus-within:ring-black/15">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="size-[18px] shrink-0 text-black/40">
          <circle cx="10.5" cy="10.5" r="7.5" />
          <path d="m16 16 5 5" />
        </svg>
        <input
          type="search"
          aria-label="Search Contacts"
          placeholder="Search Contacts"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-base placeholder:text-black/40"
        />
      </label>
      <ul key={filter} data-sheet-no-drag aria-label="Contacts" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1">
        {matches.map(({ name, phone, avatar }) => {
          const added = selected.includes(phone);
          return (
            <li key={phone} className="flex items-center gap-3 py-3.5">
              {avatar ? (
                <Image src={`/worm-app-3/stories/${avatar}.webp`} alt="" width={44} height={44} className="size-11 shrink-0 rounded-full object-cover" />
              ) : (
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-black/[0.06] text-sm font-semibold text-black/45">
                  {name.split(" ").map((word) => word[0]).join("")}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
              <button
                type="button"
                aria-label={`Add ${name}`}
                aria-pressed={added}
                onClick={() => toggleContact(phone)}
                className="group flex h-11 shrink-0 items-center rounded-full focus-visible:ring-2 focus-visible:ring-black/30 motion-safe:transition-transform active:scale-95"
              >
                <span className="flex h-8 min-w-[70px] items-center justify-center gap-1 rounded-full bg-black px-2.5 text-sm font-semibold text-white transition-colors group-aria-pressed:bg-black/[0.06] group-aria-pressed:text-black">
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
                    <path d={added ? "m2 8 4 4 8-8" : "M8 2v12M2 8h12"} />
                  </svg>
                  {added ? "Added" : "Add"}
                </span>
              </button>
            </li>
          );
        })}
        {!matches.length && <li className="py-10 text-center text-sm text-black/55" role="status">No contacts found</li>}
      </ul>
      {selected.length > 0 && (
        <a
          href={`sms:${selected.join(",")}?body=${encodeURIComponent(message)}`}
          className="mt-3 flex min-h-[52px] shrink-0 items-center justify-center rounded-[18px] bg-black font-semibold text-white motion-safe:transition-transform active:scale-95"
        >
          Invite {selected.length} {selected.length === 1 ? "contact" : "contacts"}
        </a>
      )}
    </div>
  );
}

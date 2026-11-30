"use client";

import { useState } from "react";
import Image from "next/image";
import NumberFlow from "@number-flow/react";
import { SheetBackIcon } from "@/components/playground/projects/api/ui";

type Profile = {
  name: string;
  username: string;
  interests: string[];
};

type Interest = { id: string; label: string; icon: string };
type Page = "profile" | "edit" | "interests";

const initialProfile: Profile = { name: "You", username: "you", interests: [] };
const dollarFormat = { style: "currency", currency: "USD" } as const;
const primaryButton = "flex h-[52px] w-full shrink-0 items-center justify-center rounded-[18px] bg-black text-base font-semibold text-white transition-transform active:scale-[0.94] disabled:bg-black/[0.06] disabled:text-black/30 disabled:active:scale-100";
const secondaryButton = "shrink-0 rounded-full bg-black/[0.06] px-4 py-2 text-sm font-semibold transition-transform active:scale-95";

export default function ProfileTab({
  balance,
  interestOptions,
  onDeposit,
}: {
  balance: number;
  interestOptions: Interest[];
  onDeposit: () => void;
}) {
  const [page, setPage] = useState<Page>("profile");
  const [profile, setProfile] = useState(initialProfile);
  const [draft, setDraft] = useState(initialProfile);
  const backToProfile = () => setPage("profile");
  const onProfile = page === "profile";
  const editingDetails = page === "edit";
  const interests = interestOptions.filter((interest) => profile.interests.includes(interest.id));
  const draftName = draft.name.trim();
  const draftUsername = draft.username.trim().replace(/^@+/, "");
  const title = onProfile ? "Profile" : editingDetails ? "Edit profile" : "Edit interests";

  function openEditor(next: "edit" | "interests") {
    setDraft(profile);
    setPage(next);
  }

  function saveProfile() {
    if (!draftName || !draftUsername) return;
    setProfile({ ...draft, name: draftName, username: draftUsername });
    backToProfile();
  }

  return (
    <section aria-label={title}>
      <header className="flex items-center gap-2 px-1 py-1">
        {!onProfile && (
          <button
            type="button"
            aria-label="Back to profile"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95"
            onClick={backToProfile}
          >
            <SheetBackIcon className="size-4" />
          </button>
        )}
        <h1 className="text-[24px] font-semibold tracking-tight">{title}</h1>
      </header>
      {onProfile ? (
        <>
          <div className="mt-6 flex items-center gap-3">
            <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-black/[0.06] text-[24px] font-semibold">
              {Array.from(profile.name)[0]?.toLocaleUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-semibold">{profile.name}</p>
              <p className="truncate text-sm text-black/55">@{profile.username}</p>
            </div>
            <button type="button" onClick={() => openEditor("edit")} className={secondaryButton}>
              Edit profile
            </button>
          </div>

          <section aria-label="Balance" className="mt-6 rounded-[22px] bg-white p-4">
            <p className="text-sm font-medium text-black/55">Available balance</p>
            <p className="mb-4 mt-1 text-[40px] font-semibold leading-tight tracking-tight tabular-nums [--number-flow-mask-height:0em]">
              <NumberFlow value={balance} locales="en-US" format={dollarFormat} trend={0} />
            </p>
            <button type="button" className={primaryButton} onClick={onDeposit}>
              Deposit
            </button>
          </section>

          <section aria-labelledby="worm-profile-interests" className="mt-6">
            <div className="flex items-center justify-between gap-3">
              <h3 id="worm-profile-interests" className="text-lg font-semibold">Interests</h3>
              <button type="button" aria-label="Edit interests" onClick={() => openEditor("interests")} className={secondaryButton}>
                Edit
              </button>
            </div>
            {interests.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {interests.map((interest) => (
                  <li key={interest.id} className="flex items-center gap-1.5 rounded-full bg-black/[0.05] py-1.5 pl-2 pr-3 text-sm font-medium">
                    <Image src={interest.icon} alt="" width={22} height={22} className="size-[22px] object-contain" />
                    {interest.label}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-black/55">Choose the topics you follow.</p>
            )}
          </section>
        </>
      ) : editingDetails ? (
        <form className="mt-6 space-y-4" onSubmit={(event) => {
          event.preventDefault();
          saveProfile();
        }}>
          <label className="block text-sm font-semibold">
            Display name
            <input
              value={draft.name}
              onChange={(event) => {
                const name = event.currentTarget.value;
                setDraft((current) => ({ ...current, name }));
              }}
              maxLength={40}
              required
              className="mt-1.5 h-12 w-full rounded-[14px] bg-white px-4 text-base font-medium"
            />
          </label>
          <label className="block text-sm font-semibold">
            Username
            <input
              value={draft.username}
              onChange={(event) => {
                const username = event.currentTarget.value;
                setDraft((current) => ({ ...current, username }));
              }}
              autoCapitalize="none"
              spellCheck={false}
              maxLength={24}
              required
              className="mt-1.5 h-12 w-full rounded-[14px] bg-white px-4 text-base font-medium"
            />
          </label>
          <button type="submit" disabled={!draftName || !draftUsername} className={primaryButton}>
            Save changes
          </button>
        </form>
      ) : (
        <div className="mt-6">
          <div className="space-y-2">
            {interestOptions.map((interest) => (
              <label key={interest.id} className="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-[14px] bg-black/[0.04] px-3 text-base font-medium">
                <Image src={interest.icon} alt="" width={28} height={28} className="size-7 object-contain" />
                <span className="flex-1">{interest.label}</span>
                <input
                  type="checkbox"
                  checked={draft.interests.includes(interest.id)}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    setDraft((current) => ({
                      ...current,
                      interests: checked
                        ? [...current.interests, interest.id]
                        : current.interests.filter((id) => id !== interest.id),
                    }));
                  }}
                  className="size-5 accent-black"
                />
              </label>
            ))}
          </div>
          <button type="button" onClick={saveProfile} className={`mt-4 ${primaryButton}`}>
            Save interests
          </button>
        </div>
      )}
    </section>
  );
}

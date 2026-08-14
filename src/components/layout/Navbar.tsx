import { getCurrentUser } from "@/lib/profile";
import { getProfileDisplayName } from "@/types/profile";
import { NavbarClient } from "./NavbarClient";

/** Server wrapper so the global header can reflect the signed-in account. */
export async function Navbar() {
  const currentUser = await getCurrentUser();

  return (
    <NavbarClient
      user={
        currentUser
          ? {
              email: currentUser.email,
              displayName: getProfileDisplayName(
                currentUser.profile,
                currentUser.email,
              ),
            }
          : null
      }
    />
  );
}

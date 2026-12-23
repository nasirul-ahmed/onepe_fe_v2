import { cookies } from "next/headers";
import { getQueryClient } from "@/lib/clients/getQueryClient";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import ProfileContent from "./ProfileContent";
import { redirect } from "next/navigation";
import ROUTES from "@/config/routes";

// async function getUser(token: string) {
//   const res = await fetch(
//     `${process.env.NEXT_PUBLIC_API_BASE_URL}/user/profile`,
//     {
//       headers: { Authorization: `Bearer ${token}` },
//       cache: "no-store",
//     },
//   );
//   if (!res.ok) throw new Error("Failed to fetch user");
//   return res.json();
// }

export default async function ProfilePage() {
  // const queryClient = getQueryClient();
  // const cookieStore = await cookies();
  // const token = cookieStore.get("authToken")?.value;

  // Prefetch user data on server
  // queryClient.prefetchQuery({
  //   queryKey: ["user", "profile"],
  //   queryFn: async () => {
  //     const data = await getUser(token!);
  //     return data.user;
  //   },
  // });

  // if (!token) {
  //   redirect(ROUTES.LOGIN.path);
  // }

  return (
    // <HydrationBoundary state={dehydrate(queryClient)}>
    <ProfileContent />
    // </HydrationBoundary>
  );
}

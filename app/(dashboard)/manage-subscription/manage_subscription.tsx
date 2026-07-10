"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetSubscription } from "@/features/subscriptions/api/use-get-subscription";
// import { Header } from "@/components/header";
import { HeaderLogo } from "@/components/header-logo";
import { Navigation } from "@/components/navigation";
import { Loader2 } from "lucide-react";
import { UserButton, ClerkLoading, ClerkLoaded } from "@clerk/nextjs";
// import { WelcomeMsg } from "@/components/welcome-msg";
// import { Filters } from "@/components/filters";

const ManageSubscription_Header = () => {
  const { data: subscription, isLoading } = useGetSubscription();
  const router = useRouter();

  useEffect(() => {
    //console.log({ subscription: subscription });

    if (!isLoading && !subscription) {
      router.replace("/"); // Redirect to homepage or another route
    }
  }, [subscription, isLoading, router]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <header className="bg-gradient-to-b from-blue-700 to-blue-500 px-4 py-8 lg:px-14 pb-25">
        <div className="max-w-screen-2xl mx-auto">
          <div className="w-full flex items-center justify-between mb-14">
            <div className="flex items-center lg:gap-x-16">
              <HeaderLogo />
              <Navigation />
            </div>
            <ClerkLoaded>
              <UserButton afterSignOutUrl="/" />
            </ClerkLoaded>
            <ClerkLoading>
              <Loader2 className="size-8 animate-spin text-slate-400" />
            </ClerkLoading>
          </div>
          {/* {JSON.stringify(subscription)} */}
          {/* <Filters /> */}
        </div>
      </header>
    </div>
  );
};

export default ManageSubscription_Header;

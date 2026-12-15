import Hero from "@/components/hero/Hero";
import InfoCards from "@/components/home/InfoCards";
import MembershipJourney from "@/components/shared/MembershipJourney";
import Newscard from "@/components/shared/Newscard";
import LandingPattern from "@/components/shared/LandingPattern";
import FloatingWithdrawalButton from "@/components/FloatingWithdrawalButton"


import Head from "next/head";
import AdvertSlider from "@/components/shared/AdvertSlider";
import FloatingStaffPaymentButton from "@/components/FloatingStaffPaymentButton";
import ManagedOffersAds from "@/components/shared/ManagedOffersAds";

export const dynamic = "force-dynamic";

<Head>
  <link rel="icon" href="/logo.ico" />
</Head>

export default function Home() {
  return (
    <>
      <Hero />
      <InfoCards />
      <MembershipJourney />
      <Newscard  />
      <ManagedOffersAds />
      <LandingPattern />
      <AdvertSlider />
     {/* <FloatingStaffPaymentButton /> 
      <FloatingWithdrawalButton /> */}
    </>
  );
}

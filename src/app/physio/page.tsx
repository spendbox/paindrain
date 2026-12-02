import Booking from "@/components/Booking";
import { SAMPLE_PHYSIOS } from "@/lib/physios";

export const metadata = { title: "Physiotherapy – Synapse" };

export default function PhysioPage() {
  return <Booking type="physio" physios={SAMPLE_PHYSIOS.filter((p) => p.verified)} />;
}

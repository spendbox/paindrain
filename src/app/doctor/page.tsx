import Booking from "@/components/Booking";

export const metadata = { title: "Talk to a doctor – Synapse" };

export default function DoctorPage() {
  return <Booking type="doctor" physios={[]} />;
}

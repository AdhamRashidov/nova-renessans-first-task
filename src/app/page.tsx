import { redirect } from "next/navigation";
import { PATHS } from "@/routes/paths";

export default function RootPage() {
  redirect(PATHS.DASHBOARD);
}

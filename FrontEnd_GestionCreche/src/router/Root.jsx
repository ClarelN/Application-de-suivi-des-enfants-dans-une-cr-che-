import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { Loading } from "../components/ui/States";

export default function Root() {
  return (
    <Suspense fallback={<Loading />}>
      <Outlet />
    </Suspense>
  );
}

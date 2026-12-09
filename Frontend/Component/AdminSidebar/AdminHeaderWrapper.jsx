"use client";
import LogIn from "@/Component/Buttons/LoginButton";
import LogOut from "@/Component/Buttons/LogoutButton";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import useHydrated from "@/Libraries/useHydrated";

const AdminHeaderWrapper = () => {
  // Get status from BOTH slices
  const IsLoggIn = useSelector((state) => state.LogInSlice.IsLoggIn); //get role frm
  let IsLoggedIn = useSelector((state) => state.GlobalSlice.Role); //get role from a checklogin

  const isClient = useHydrated();

  if (!isClient) return null;

  return (
    <div className="flex gap-5">
      {IsLoggIn || IsLoggedIn ? <LogOut /> : <LogIn />}
    </div>
  );
};

export default AdminHeaderWrapper;

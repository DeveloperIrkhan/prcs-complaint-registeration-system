"use client";
import { useGetAllComplaintsQuery } from "@/features/complaintApi";
import { useComplaintStore } from "@/features/store";
import { useGetAllUserQuery } from "@/features/UserAPI";
import { useUserStore } from "@/features/UserStore";
import React, { useEffect } from "react";
import Spinner from "./Spinner/Spinner";

const ClientHydration = () => {
  const { setComplaints } = useComplaintStore();
  const { setUsers } = useUserStore();
  const { data, isLoading: isComplaintsLoading } = useGetAllComplaintsQuery();
  const { data: usersData, isLoading: isUsersLoading } = useGetAllUserQuery();

  useEffect(() => {
    if (data?.complaints) {
      setComplaints(data.complaints);
    }
  }, [data, setComplaints]);

  useEffect(() => {
    if (usersData?.users) {
      setUsers(usersData.users);
    }
  }, [usersData, setUsers]);

  return <div>{(isComplaintsLoading || isUsersLoading) && <Spinner />}</div>;
};

export default ClientHydration;

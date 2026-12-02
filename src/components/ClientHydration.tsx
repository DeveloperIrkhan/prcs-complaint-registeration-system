"use client";
import { useGetAllComplaintsQuery } from "@/features/complaintApi";
import { useComplaintStore } from "@/features/store";
import { useGetAllUserQuery } from "@/features/UserAPI";
import { useUserStore } from "@/features/UserStore";
import React, { useEffect } from "react";
import { toast } from "react-toastify";
import Spinner from "./Spinner/Spinner";

const ClientHydration = () => {
  const { setComplaints } = useComplaintStore();
  const { setUsers } = useUserStore();
  const {
    data,
    isLoading: isComplaintsLoading,
    isError: isComplaintsError
  } = useGetAllComplaintsQuery();
  const {
    data: usersData,
    isLoading: isUsersLoading,
    isError: isUsersError
  } = useGetAllUserQuery();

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

  useEffect(() => {
    if (isComplaintsError) {
      toast.error("Could not load complaints. Please refresh the page.");
    }
  }, [isComplaintsError]);

  useEffect(() => {
    if (isUsersError) {
      toast.error("Could not load team members. Please refresh the page.");
    }
  }, [isUsersError]);

  return <div>{(isComplaintsLoading || isUsersLoading) && <Spinner />}</div>;
};

export default ClientHydration;

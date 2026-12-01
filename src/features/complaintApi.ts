import { complaintPriority } from "@/enums/complaintPriority";
import { IComplaint, IMessages } from "@/interfaces/interfaces";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

interface IComplaintsResponse {
  complaints: IComplaint[];
  success?: boolean;
  message?: string;
}

interface IUpdateComplaintResponse {
  complaint: IComplaint;
  success?: boolean;
  message?: string;
}

interface IComplaintResponse {
  message: string;
  success?: boolean;
  registeredComplaint?: IComplaint;
}

interface IMessageResponse {
  success: boolean;
  conversation: IMessages | null;
  message: string;
}

interface IRegisterComplaintResponse {
  success: boolean;
  message: string;
  complaint: IComplaint;
}

export const complaintsApi = createApi({
  reducerPath: "complaintsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api"
  }),
  tagTypes: ["complaints"],
  endpoints: (builder) => ({
    getAllComplaints: builder.query<IComplaintsResponse, void>({
      query: () => ({
        url: "/complaints/get-all-complaints",
        method: "GET"
      }),
      providesTags: ["complaints"]
    }),

    registerComplaint: builder.mutation<IRegisterComplaintResponse, FormData>({
      query: (formData) => ({
        url: "/complaints/register",
        method: "POST",
        body: formData
      }),
      invalidatesTags: ["complaints"]
    }),

    sendComplaintEmail: builder.mutation<
      { success: boolean; message: string },
      { userEmail: string; emailType: string; trackingId: string }
    >({
      query: ({ userEmail, emailType, trackingId }) => ({
        url: "/complaints/email",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userEmail, emailType, trackingId })
      })
    }),

    getComplaintById: builder.query<IComplaintResponse, { trackingId: string }>({
      query: ({ trackingId }) => ({
        url: `/complaints/get-complaint/${trackingId}`,
        method: "GET"
      }),
      providesTags: ["complaints"]
    }),

    updateComplaint: builder.mutation<
      IUpdateComplaintResponse,
      { complaintId: string; priority: complaintPriority; assignedTo: string }
    >({
      query: ({ complaintId, priority, assignedTo }) => ({
        url: `/complaints/update-complaint/${complaintId}`,
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priority, assignedTo })
      }),
      invalidatesTags: ["complaints"]
    }),

    updateComplaintStatus: builder.mutation<
      IUpdateComplaintResponse,
      { complaintId: string; complaintStatus: string }
    >({
      query: ({ complaintId, complaintStatus }) => ({
        url: `/complaints/update-complaint-status/${complaintId}`,
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complaintStatus })
      }),
      invalidatesTags: ["complaints"]
    }),

    sendMessage: builder.mutation<
      IMessageResponse,
      { complaintId: string; message: string }
    >({
      query: ({ complaintId, message }) => ({
        url: `/message/send-receive/${complaintId}`,
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      }),
      invalidatesTags: ["complaints"]
    }),

    getAllMessages: builder.query<IMessageResponse, { complaintId: string }>({
      query: ({ complaintId }) => ({
        url: `/message/get-all-messages/${complaintId}`,
        method: "GET"
      }),
      providesTags: ["complaints"]
    })
  })
});

export const {
  useGetAllComplaintsQuery,
  useRegisterComplaintMutation,
  useGetComplaintByIdQuery,
  useUpdateComplaintMutation,
  useSendComplaintEmailMutation,
  useUpdateComplaintStatusMutation,
  useSendMessageMutation,
  useGetAllMessagesQuery
} = complaintsApi;

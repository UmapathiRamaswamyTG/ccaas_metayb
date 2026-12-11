import { baseApi } from "./baseApi";

export type BookingStatus =
  | "new"
  | "contacted"
  | "completed"
  | "cancelled";

export interface Booking {
  id: string;
  productId: string;
  productName: string;
  name: string;
  email: string;
  phone: string | null;
  preferredAt: string;
  timezone: string | null;
  notes: string | null;
  status: BookingStatus;
  confirmationSentAt?: string | null;
  reminderSentAt?: string | null;
  createdAt: string;
}

export const bookingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBookings: builder.query<Booking[], void>({
      query: () => "/bookings",
      transformResponse: (response: { bookings: Booking[] }) =>
        response.bookings,
      providesTags: ["Booking"],
    }),

    updateBookingStatus: builder.mutation<
      Booking,
      { id: string; status: BookingStatus }
    >({
      query: ({ id, status }) => ({
        url: `/bookings/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Booking"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetBookingsQuery,
  useUpdateBookingStatusMutation,
} = bookingsApi;

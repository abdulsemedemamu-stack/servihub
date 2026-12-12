import React, {
  createContext,
  ReactNode,
  useContext,
  useState,
} from "react";

export type BookingStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled";

export type Booking = {
  id: string;
  service: string;
  provider: string;
  customer: string;
  date: string;
  time: string;
  location: string;
  price: string;
  status: BookingStatus;
};

type BookingContextType = {
  bookings: Booking[];
  updateBookingStatus: (
    bookingId: string,
    status: BookingStatus
  ) => void;
  getBooking: (bookingId: string) => Booking | undefined;
};

const BookingContext = createContext<
  BookingContextType | undefined
>(undefined);

const initialBookings: Booking[] = [
  {
    id: "SVH-1001",
    service: "Computer Repair",
    provider: "Samuel Tech",
    customer: "Abdulsemed Emamu",
    date: "Tuesday, September 29",
    time: "10:30 AM",
    location: "Wolkite, Ethiopia",
    price: "$17",
    status: "pending",
  },
];

export function BookingProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [bookings, setBookings] =
    useState<Booking[]>(initialBookings);

  const updateBookingStatus = (
    bookingId: string,
    status: BookingStatus
  ) => {
    setBookings((current) =>
      current.map((booking) =>
        booking.id === bookingId
          ? {
              ...booking,
              status,
            }
          : booking
      )
    );
  };

  const getBooking = (bookingId: string) => {
    return bookings.find(
      (booking) => booking.id === bookingId
    );
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        updateBookingStatus,
        getBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error(
      "useBookings must be used inside BookingProvider"
    );
  }

  return context;
}
import axiosInstance from '@/lib/axios';

export async function getInitialBookingAmount() {
  const { data } = await axiosInstance.get('/payment-amount-type/INITIAL_BOOKING_AMOUNT');
  return data.data;
}

export async function updatePaymentAmount(id: string, payload: { amount: number; isActive: boolean }) {
  const { data } = await axiosInstance.put(`/payment-amount/${id}`, payload);
  return data.data;
}

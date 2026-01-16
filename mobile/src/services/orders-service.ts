import { supabase } from '../config/supabase';
import { UUID } from 'crypto';

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface CreateOrderRequest {
  customerId: string;
  venueId: string;
  items: OrderItem[];
  totalPrice: number;
  paymentMethod: 'card' | 'cash' | 'wallet';
  customerLatitude: number;
  customerLongitude: number;
  specialInstructions?: string;
}

export interface Order {
  id: string;
  customerId: string;
  venueId: string;
  items: OrderItem[];
  totalPrice: number;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
}

// Create a new order
export const createOrder = async (request: CreateOrderRequest): Promise<Order> => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .insert({
        customer_id: request.customerId,
        venue_id: request.venueId,
        items: JSON.stringify(request.items),
        total_price: request.totalPrice,
        payment_method: request.paymentMethod,
        payment_status: 'pending',
        status: 'pending',
        customer_location: `POINT(${request.customerLongitude} ${request.customerLatitude})`,
        special_instructions: request.specialInstructions || null,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      customerId: data.customer_id,
      venueId: data.venue_id,
      items: JSON.parse(data.items),
      totalPrice: data.total_price,
      status: data.status,
      paymentStatus: data.payment_status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

// Get user's orders
export const getUserOrders = async (userId: string): Promise<Order[]> => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map((order: any) => ({
      id: order.id,
      customerId: order.customer_id,
      venueId: order.venue_id,
      items: JSON.parse(order.items),
      totalPrice: order.total_price,
      status: order.status,
      paymentStatus: order.payment_status,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
    }));
  } catch (error) {
    console.error('Error fetching user orders:', error);
    throw error;
  }
};

// Get single order
export const getOrderById = async (orderId: string): Promise<Order> => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (error) throw error;

    return {
      id: data.id,
      customerId: data.customer_id,
      venueId: data.venue_id,
      items: JSON.parse(data.items),
      totalPrice: data.total_price,
      status: data.status,
      paymentStatus: data.payment_status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  } catch (error) {
    console.error('Error fetching order:', error);
    throw error;
  }
};

// Cancel order
export const cancelOrder = async (orderId: string): Promise<Order> => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      customerId: data.customer_id,
      venueId: data.venue_id,
      items: JSON.parse(data.items),
      totalPrice: data.total_price,
      status: data.status,
      paymentStatus: data.payment_status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  } catch (error) {
    console.error('Error cancelling order:', error);
    throw error;
  }
};

// Get orders for venue (for bartenders/deliverers)
export const getVenueOrders = async (venueId: string): Promise<Order[]> => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('venue_id', venueId)
      .in('status', ['pending', 'accepted', 'in_progress'])
      .order('created_at', { ascending: true });

    if (error) throw error;

    return data.map((order: any) => ({
      id: order.id,
      customerId: order.customer_id,
      venueId: order.venue_id,
      items: JSON.parse(order.items),
      totalPrice: order.total_price,
      status: order.status,
      paymentStatus: order.payment_status,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
    }));
  } catch (error) {
    console.error('Error fetching venue orders:', error);
    throw error;
  }
};

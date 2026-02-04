import type { OrderStatus } from "../types/order";

interface OrderStatusFilterProps {
  value: OrderStatus | "all";
  onChange: (value: OrderStatus | "all") => void;
  totalCount: number;
  filteredCount: number;
}

export default function OrderStatusFilter({ value, onChange }: OrderStatusFilterProps) {
  return (
    <div className="flex items-center gap-3">
      <label className="text-gray-700 font-semibold">Lọc theo trạng thái:</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value === "all" ? "all" : Number(e.target.value) as OrderStatus)}
        className="px-6 py-3 bg-white border-2 border-gray-200 rounded-xl font-medium text-gray-900 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
      >
        <option value="all">Tất cả</option>
        <option value={0}>Chờ xác nhận</option>
        <option value={1}>Đang xử lý</option>
        <option value={2}>Đang giao</option>
        <option value={3}>Đã giao</option>
        <option value={4}>Hoàn thành</option>
        <option value={5}>Đã hủy</option>
      </select>
    </div>
  );
}

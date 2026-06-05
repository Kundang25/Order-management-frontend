import api from "./axiosInstance";

const CATEGORY_MAP = {
  Beverages: "beverages",
  Meals: "meals",
  Snacks: "snacks",
};

const CHART_COLORS = [
  "#047857",
  "#059669",
  "#34d399",
  "#10b981",
  "#6ee7b7",
  "#a7f3d0",
  "#064e3b",
  "#065f46",
];

export const fetchMenuItems = async () => {
  const response = await api.get("/menu-items");
  return response.data;
};

export const fetchOrders = async () => {
  const response = await api.get("getOrdersToBeServed");
  return response.data.result || [];
};

export const groupMenuByCategory = (menuItems) => {
  const grouped = { beverages: [], meals: [], snacks: [] };

  menuItems.forEach((item) => {
    const key = CATEGORY_MAP[item.item_type];
    if (!key) return;

    const sellingPrice = parseFloat(item.selling_price) || 0;
    const wholesalePrice = parseFloat(item.wholesale_price) || 0;
    const quantity = item.ordered || 0;

    grouped[key].push({
      item: item.name,
      quantity,
      price: sellingPrice,
      profit: quantity * (sellingPrice - wholesalePrice),
      revenue: quantity * sellingPrice,
    });
  });

  return grouped;
};

export const buildItemTypeLookup = (menuItems) => {
  const lookup = {};
  menuItems.forEach((item) => {
    lookup[item.name] = item.item_type;
  });
  return lookup;
};

const getCategoryKey = (itemType) => CATEGORY_MAP[itemType] || null;

export const computeOrderStats = (orders, itemTypeLookup) => {
  const completedOrders = orders.filter((o) => o.order_status === "COMPLETED");
  const totalRevenue = completedOrders.reduce(
    (sum, o) => sum + parseFloat(o.price || 0),
    0
  );

  const hourCounts = {};
  orders.forEach((order) => {
    const hour = new Date(order.order_date).getHours();
    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
  });

  let peakHour = 12;
  let peakCount = 0;
  Object.entries(hourCounts).forEach(([hour, count]) => {
    if (count > peakCount) {
      peakCount = count;
      peakHour = parseInt(hour, 10);
    }
  });

  const formatHour = (h) => {
    const period = h >= 12 ? "PM" : "AM";
    const display = h % 12 || 12;
    return `${display} ${period}`;
  };

  const peakTime =
    peakCount > 0
      ? `${formatHour(peakHour)} - ${formatHour((peakHour + 2) % 24)}`
      : "N/A";

  const today = new Date().toDateString();
  const dailyCustomers = new Set(
    orders
      .filter((o) => new Date(o.order_date).toDateString() === today)
      .map((o) => o.user_id)
  ).size;

  const categoryTotals = { snacks: 0, meals: 0, beverages: 0 };

  orders.forEach((order) => {
    order.items?.forEach((item) => {
      const itemType = itemTypeLookup[item.item_name];
      const key = getCategoryKey(itemType);
      if (key) {
        categoryTotals[key] += item.quantity || 0;
      }
    });
  });

  return {
    totalRevenue,
    totalOrders: orders.length,
    completedOrders: completedOrders.length,
    peakTime,
    dailyCustomers,
    categoryTotals,
  };
};

const aggregateOrdersByPeriod = (orders, itemTypeLookup, period) => {
  const buckets = {};

  orders.forEach((order) => {
    const date = new Date(order.order_date);
    let key;

    if (period === "weekly") {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      key = days[date.getDay()];
    } else if (period === "monthly") {
      key = date.toLocaleString("default", { month: "long" });
    } else {
      key = String(date.getFullYear());
    }

    if (!buckets[key]) {
      buckets[key] = { snacks: 0, meals: 0, beverages: 0 };
    }

    order.items?.forEach((item) => {
      const itemType = itemTypeLookup[item.item_name];
      const catKey = getCategoryKey(itemType);
      if (catKey) {
        buckets[key][catKey] += item.quantity || 0;
      }
    });
  });

  return buckets;
};

export const buildChartData = (orders, itemTypeLookup, period) => {
  const buckets = aggregateOrdersByPeriod(orders, itemTypeLookup, period);
  const xKey = period === "weekly" ? "day" : period === "monthly" ? "month" : "year";

  const defaultKeys =
    period === "weekly"
      ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
      : period === "monthly"
        ? [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December",
          ]
        : [];

  const keys =
    defaultKeys.length > 0
      ? defaultKeys.filter((k) => buckets[k] !== undefined || defaultKeys.includes(k))
      : Object.keys(buckets).sort();

  const usedKeys =
    Object.keys(buckets).length > 0
      ? period === "weekly"
        ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].filter(
            (d) => buckets[d] !== undefined
          )
        : period === "monthly"
          ? Object.keys(buckets)
          : Object.keys(buckets).sort()
      : keys.slice(0, period === "weekly" ? 5 : period === "monthly" ? 5 : 3);

  return usedKeys.map((key) => ({
    [xKey]: key,
    snacks: buckets[key]?.snacks || 0,
    meals: buckets[key]?.meals || 0,
    beverages: buckets[key]?.beverages || 0,
  }));
};

export const buildPieData = (categoryTotals) => {
  const total =
    categoryTotals.snacks + categoryTotals.meals + categoryTotals.beverages;
  if (total === 0) {
    return [
      { name: "Snacks", value: 0 },
      { name: "Meals", value: 0 },
      { name: "Beverages", value: 0 },
    ];
  }
  return [
    { name: "Snacks", value: Math.round((categoryTotals.snacks / total) * 100) },
    { name: "Meals", value: Math.round((categoryTotals.meals / total) * 100) },
    { name: "Beverages", value: Math.round((categoryTotals.beverages / total) * 100) },
  ];
};

export const buildCategoryStats = (menuItems, orders, category) => {
  const typeName =
    category === "beverages"
      ? "Beverages"
      : category === "meals"
        ? "Meals"
        : "Snacks";

  const categoryItems = menuItems.filter((i) => i.item_type === typeName);
  const itemTypeLookup = buildItemTypeLookup(menuItems);

  const today = new Date().toDateString();
  let dailySales = 0;
  let itemsSold = 0;
  const hourCounts = {};
  const customersToday = new Set();

  orders.forEach((order) => {
    const orderDate = new Date(order.order_date);
    const isToday = orderDate.toDateString() === today;

    order.items?.forEach((item) => {
      const itemType = itemTypeLookup[item.item_name];
      if (itemType !== typeName) return;

      itemsSold += item.quantity || 0;
      if (isToday) {
        const menuItem = categoryItems.find((m) => m.name === item.item_name);
        const price = parseFloat(menuItem?.selling_price || 0);
        dailySales += price * (item.quantity || 0);
        customersToday.add(order.user_id);
      }

      const hour = orderDate.getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + (item.quantity || 0);
    });
  });

  let peakHour = 12;
  let peakCount = 0;
  Object.entries(hourCounts).forEach(([hour, count]) => {
    if (count > peakCount) {
      peakCount = count;
      peakHour = parseInt(hour, 10);
    }
  });

  const formatHour = (h) => {
    const period = h >= 12 ? "PM" : "AM";
    const display = h % 12 || 12;
    return `${display} ${period}`;
  };

  const popularItems = [...categoryItems]
    .sort((a, b) => (b.ordered || 0) - (a.ordered || 0))
    .slice(0, 5)
    .map((item) => ({ name: item.name, sold: item.ordered || 0 }));

  const timeSlots = ["6 AM", "9 AM", "12 PM", "3 PM", "6 PM"];
  const slotHours = [6, 9, 12, 15, 18];
  const timeData = timeSlots.map((time, idx) => {
    const hour = slotHours[idx];
    const sales = hourCounts[hour] || hourCounts[hour + 1] || 0;
    return { time, sales };
  });

  return {
    dailySales,
    itemsSold,
    peakHours:
      peakCount > 0
        ? `${formatHour(peakHour)} - ${formatHour((peakHour + 2) % 24)}`
        : "N/A",
    customerCount: customersToday.size,
    popularItems,
    timeData,
  };
};

export const getChartColors = (count) =>
  Array.from({ length: count }, (_, i) => CHART_COLORS[i % CHART_COLORS.length]);

export const formatCurrency = (amount) =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

export const parsePrice = (price) => parseFloat(price) || 0;

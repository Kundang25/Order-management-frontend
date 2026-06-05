import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { IndianRupee, TrendingUp, Clock, Users } from 'lucide-react';
import { StatsCard } from './StatsCard';
import {
  fetchMenuItems,
  fetchOrders,
  buildItemTypeLookup,
  computeOrderStats,
  buildChartData,
  buildPieData,
  formatCurrency,
} from '@/services/analyticsService';

const COLORS = ['#34d399', '#059669', '#047857'];

export const Dashboard = () => {
  const [timeframe, setTimeframe] = useState('weekly');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [pieData, setPieData] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [menuItems, orders] = await Promise.all([
          fetchMenuItems(),
          fetchOrders(),
        ]);
        const itemTypeLookup = buildItemTypeLookup(menuItems);
        const orderStats = computeOrderStats(orders, itemTypeLookup);
        setStats(orderStats);
        setChartData(buildChartData(orders, itemTypeLookup, timeframe));
        setPieData(buildPieData(orderStats.categoryTotals));
      } catch (err) {
        console.error('Error loading records dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [timeframe]);

  const getXAxisKey = () => {
    switch (timeframe) {
      case 'weekly': return 'day';
      case 'monthly': return 'month';
      case 'yearly': return 'year';
      default: return 'day';
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-emerald-700">
        Loading records...
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard
          title="Total Revenue"
          value={formatCurrency(stats?.totalRevenue || 0)}
          icon={IndianRupee}
        />
        <StatsCard
          title="Total Orders"
          value={String(stats?.totalOrders || 0)}
          icon={TrendingUp}
        />
        <StatsCard
          title="Peak Time"
          value={stats?.peakTime || 'N/A'}
          icon={Clock}
        />
        <StatsCard
          title="Daily Customers"
          value={String(stats?.dailyCustomers || 0)}
          icon={Users}
        />
      </div>
      <div className="flex justify-end">
        <Tabs defaultValue="weekly" onValueChange={setTimeframe}>
          <TabsList className="bg-emerald-100">
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-emerald-900">Sales Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey={getXAxisKey()}
                  angle={timeframe === 'monthly' ? -45 : 0}
                  textAnchor={timeframe === 'monthly' ? 'end' : 'middle'}
                  height={60}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="snacks" fill="#34d399" />
                <Bar dataKey="meals" fill="#059669" />
                <Bar dataKey="beverages" fill="#047857" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-emerald-900">Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white md:col-span-2">
          <CardHeader>
            <CardTitle className="text-emerald-900">Trend Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey={getXAxisKey()} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="snacks" stroke="#34d399" />
                <Line type="monotone" dataKey="meals" stroke="#059669" />
                <Line type="monotone" dataKey="beverages" stroke="#047857" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

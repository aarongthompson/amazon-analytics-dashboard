import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Download,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Package,
} from "lucide-react";

const priceHistoryData = [
  { date: "Jan 1", price: 29.99, competitor: 32.99 },
  { date: "Jan 8", price: 27.99, competitor: 31.99 },
  { date: "Jan 15", price: 28.99, competitor: 30.99 },
  { date: "Jan 22", price: 26.99, competitor: 29.99 },
  { date: "Jan 29", price: 24.99, competitor: 28.99 },
  { date: "Feb 5", price: 25.99, competitor: 27.99 },
  { date: "Feb 12", price: 27.99, competitor: 28.99 },
];

const salesRankData = [
  { date: "Jan 1", rank: 1500, category: "Electronics" },
  { date: "Jan 8", rank: 1200, category: "Electronics" },
  { date: "Jan 15", rank: 980, category: "Electronics" },
  { date: "Jan 22", rank: 850, category: "Electronics" },
  { date: "Jan 29", rank: 720, category: "Electronics" },
  { date: "Feb 5", rank: 650, category: "Electronics" },
  { date: "Feb 12", rank: 580, category: "Electronics" },
];

const adPerformanceData = [
  { campaign: "Sponsored Products", spend: 1250, sales: 4800, acos: 26, roas: 3.84 },
  { campaign: "Sponsored Brands", spend: 850, sales: 2950, acos: 29, roas: 3.47 },
  { campaign: "Sponsored Display", spend: 450, sales: 1200, acos: 38, roas: 2.67 },
  { campaign: "Video Ads", spend: 320, sales: 890, acos: 36, roas: 2.78 },
];

const topProducts = [
  { asin: "B0123456789", name: "Wireless Bluetooth Headphones", units: 1284, revenue: 38520, change: 12.5 },
  { asin: "B0987654321", name: "USB-C Hub Multiport Adapter", units: 967, revenue: 28043, change: 8.3 },
  { asin: "B0567890123", name: "LED Desk Lamp with USB Port", units: 845, revenue: 21125, change: -3.2 },
  { asin: "B0345678901", name: "Mechanical Gaming Keyboard", units: 623, revenue: 43610, change: 15.7 },
  { asin: "B0789012345", name: "Portable Power Bank 20000mAh", units: 512, revenue: 15360, change: 5.1 },
];

function MetricCard({
  title,
  value,
  change,
  changeLabel,
  icon,
}: {
  title: string;
  value: string;
  change: number;
  changeLabel: string;
  icon: React.ReactNode;
}) {
  const isPositive = change >= 0;

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {icon}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{title}</p>
              <p className="text-xl font-bold">{value}</p>
            </div>
          </div>
          <div className={`flex items-center gap-1 ${isPositive ? "text-green-500" : "text-red-500"}`}>
            {isPositive ? (
              <ArrowUpRight className="h-4 w-4" />
            ) : (
              <ArrowDownRight className="h-4 w-4" />
            )}
            <span className="text-sm font-medium">{Math.abs(change)}%</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2">{changeLabel}</p>
      </CardContent>
    </Card>
  );
}

export default function Analytics() {
  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            Analytics
          </h1>
          <p className="text-muted-foreground">
            Deep dive into your Amazon performance metrics
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Sales"
          value="$147,823"
          change={12.5}
          changeLabel="vs last month"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <MetricCard
          title="Ad Spend"
          value="$2,870"
          change={-5.3}
          changeLabel="vs last month"
          icon={<TrendingDown className="h-5 w-5" />}
        />
        <MetricCard
          title="ACOS"
          value="28.4%"
          change={-2.1}
          changeLabel="vs last month"
          icon={<TrendingDown className="h-5 w-5" />}
        />
        <MetricCard
          title="Units Sold"
          value="4,231"
          change={8.7}
          changeLabel="vs last month"
          icon={<Package className="h-5 w-5" />}
        />
      </div>

      <Tabs defaultValue="price-history" className="space-y-4">
        <TabsList>
          <TabsTrigger value="price-history" data-testid="tab-price-history">Price History</TabsTrigger>
          <TabsTrigger value="sales-rank" data-testid="tab-sales-rank">Sales Rank</TabsTrigger>
          <TabsTrigger value="advertising" data-testid="tab-advertising">Advertising</TabsTrigger>
          <TabsTrigger value="products" data-testid="tab-products">Top Products</TabsTrigger>
        </TabsList>

        <TabsContent value="price-history">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Price History (Keepa Data)</CardTitle>
              <CardDescription>
                Track your product prices against competitors over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={priceHistoryData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="date" className="text-xs" stroke="hsl(var(--muted-foreground))" />
                    <YAxis className="text-xs" stroke="hsl(var(--muted-foreground))" domain={[20, 35]} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                      formatter={(value: number) => [`$${value}`, ""]}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="price"
                      stroke="hsl(var(--chart-1))"
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--chart-1))", strokeWidth: 2 }}
                      name="Your Price"
                    />
                    <Line
                      type="monotone"
                      dataKey="competitor"
                      stroke="hsl(var(--chart-3))"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ fill: "hsl(var(--chart-3))", strokeWidth: 2 }}
                      name="Competitor Avg"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales-rank">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sales Rank Trends</CardTitle>
              <CardDescription>
                Monitor your Best Sellers Rank (BSR) over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesRankData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="date" className="text-xs" stroke="hsl(var(--muted-foreground))" />
                    <YAxis className="text-xs" stroke="hsl(var(--muted-foreground))" reversed domain={[400, 1600]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                      formatter={(value: number) => [`#${value}`, "Rank"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="rank"
                      stroke="hsl(var(--chart-2))"
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--chart-2))", strokeWidth: 2 }}
                      name="BSR"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advertising">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Advertising Performance</CardTitle>
              <CardDescription>
                Campaign performance metrics from Amazon Marketing Services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={adPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="campaign" className="text-xs" stroke="hsl(var(--muted-foreground))" />
                    <YAxis className="text-xs" stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="spend" fill="hsl(var(--chart-1))" name="Spend ($)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="sales" fill="hsl(var(--chart-2))" name="Sales ($)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaign</TableHead>
                    <TableHead className="text-right">Spend</TableHead>
                    <TableHead className="text-right">Sales</TableHead>
                    <TableHead className="text-right">ACOS</TableHead>
                    <TableHead className="text-right">ROAS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {adPerformanceData.map((row) => (
                    <TableRow key={row.campaign}>
                      <TableCell className="font-medium">{row.campaign}</TableCell>
                      <TableCell className="text-right">${row.spend.toLocaleString()}</TableCell>
                      <TableCell className="text-right">${row.sales.toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={row.acos < 30 ? "default" : "secondary"}>
                          {row.acos}%
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{row.roas.toFixed(2)}x</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top Performing Products</CardTitle>
              <CardDescription>
                Your best selling products by revenue
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>ASIN</TableHead>
                    <TableHead className="text-right">Units</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts.map((product) => (
                    <TableRow key={product.asin}>
                      <TableCell className="font-medium max-w-[200px] truncate">
                        {product.name}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {product.asin}
                      </TableCell>
                      <TableCell className="text-right">{product.units.toLocaleString()}</TableCell>
                      <TableCell className="text-right">${product.revenue.toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <div className={`flex items-center justify-end gap-1 ${product.change >= 0 ? "text-green-500" : "text-red-500"}`}>
                          {product.change >= 0 ? (
                            <ArrowUpRight className="h-3 w-3" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3" />
                          )}
                          <span className="text-sm">{Math.abs(product.change)}%</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

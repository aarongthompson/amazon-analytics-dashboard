import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Plus, CheckCircle, XCircle, RefreshCw, Trash2, Key, ExternalLink } from "lucide-react";
import { SiAmazon } from "react-icons/si";
import type { DataSource, DataSourceType } from "@shared/schema";

const sourceConfigs: Record<DataSourceType, { name: string; description: string; fields: { key: string; label: string; placeholder: string; type?: string }[]; docsUrl: string }> = {
  vendor_central: {
    name: "Amazon Vendor Central",
    description: "Access wholesale purchasing, PO management, and vendor analytics data",
    fields: [
      { key: "client_id", label: "Client ID", placeholder: "Enter your Client ID" },
      { key: "client_secret", label: "Client Secret", placeholder: "Enter your Client Secret", type: "password" },
      { key: "refresh_token", label: "Refresh Token", placeholder: "Enter your Refresh Token", type: "password" },
    ],
    docsUrl: "https://developer-docs.amazon.com/sp-api/",
  },
  seller_central: {
    name: "Amazon Seller Central",
    description: "Access sales, inventory, orders, and fulfillment data from your seller account",
    fields: [
      { key: "client_id", label: "Client ID", placeholder: "Enter your Client ID" },
      { key: "client_secret", label: "Client Secret", placeholder: "Enter your Client Secret", type: "password" },
      { key: "refresh_token", label: "Refresh Token", placeholder: "Enter your Refresh Token", type: "password" },
    ],
    docsUrl: "https://developer-docs.amazon.com/sp-api/",
  },
  marketing_services: {
    name: "Amazon Marketing Services",
    description: "Access advertising campaigns, performance metrics, and ad spend data",
    fields: [
      { key: "client_id", label: "Client ID", placeholder: "Enter your Client ID" },
      { key: "client_secret", label: "Client Secret", placeholder: "Enter your Client Secret", type: "password" },
      { key: "refresh_token", label: "Refresh Token", placeholder: "Enter your Refresh Token", type: "password" },
      { key: "profile_id", label: "Profile ID", placeholder: "Enter your Advertising Profile ID" },
    ],
    docsUrl: "https://advertising.amazon.com/API/docs/en-us",
  },
  keepa: {
    name: "Keepa",
    description: "Access product price history, sales rank tracking, and competitive analysis",
    fields: [
      { key: "api_key", label: "API Key", placeholder: "Enter your Keepa API Key", type: "password" },
    ],
    docsUrl: "https://keepa.com/#!discuss/t/using-the-keepa-api/95",
  },
};

function DataSourceCard({ source, onRefresh, onDelete }: { source: DataSource; onRefresh: () => void; onDelete: () => void }) {
  const config = sourceConfigs[source.type as DataSourceType];
  const isConnected = source.isConnected === 1;

  return (
    <Card className="hover-elevate">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <SiAmazon className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-base">{source.name}</CardTitle>
              <CardDescription className="text-xs">{config?.description}</CardDescription>
            </div>
          </div>
          {isConnected ? (
            <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50 dark:bg-green-950/30 dark:border-green-800 shrink-0">
              <CheckCircle className="h-3 w-3 mr-1" />
              Connected
            </Badge>
          ) : (
            <Badge variant="outline" className="text-muted-foreground shrink-0">
              <XCircle className="h-3 w-3 mr-1" />
              Disconnected
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="text-xs text-muted-foreground">
            {source.lastSync ? (
              <>Last synced: {new Date(source.lastSync).toLocaleString()}</>
            ) : (
              <>Never synced</>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onRefresh}
              data-testid={`button-refresh-${source.type}`}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onDelete}
              className="text-destructive hover:text-destructive"
              data-testid={`button-delete-${source.type}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AddDataSourceDialog() {
  const [open, setOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<DataSourceType | "">("");
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; type: DataSourceType; credentials: Record<string, string> }) => {
      return apiRequest("POST", "/api/data-sources", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-sources"] });
      setOpen(false);
      setSelectedType("");
      setCredentials({});
      setName("");
      toast({
        title: "Data source added",
        description: "Your data source has been connected successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add data source. Please check your credentials.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!selectedType || !name) return;
    createMutation.mutate({
      name,
      type: selectedType,
      credentials,
    });
  };

  const config = selectedType ? sourceConfigs[selectedType] : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-data-source">
          <Plus className="h-4 w-4 mr-2" />
          Add Data Source
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Data Source</DialogTitle>
          <DialogDescription>
            Connect a new Amazon or Keepa data source to your dashboard.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="type">Data Source Type</Label>
            <Select value={selectedType} onValueChange={(v) => setSelectedType(v as DataSourceType)}>
              <SelectTrigger id="type" data-testid="select-source-type">
                <SelectValue placeholder="Select a data source" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(sourceConfigs).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedType && (
            <>
              <div className="space-y-2">
                <Label htmlFor="name">Display Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., My Store - Vendor Central"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="input-source-name"
                />
              </div>

              {config?.fields.map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label htmlFor={field.key}>{field.label}</Label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id={field.key}
                      type={field.type || "text"}
                      placeholder={field.placeholder}
                      value={credentials[field.key] || ""}
                      onChange={(e) => setCredentials({ ...credentials, [field.key]: e.target.value })}
                      className="pl-10"
                      data-testid={`input-${field.key}`}
                    />
                  </div>
                </div>
              ))}

              {config?.docsUrl && (
                <a
                  href={config.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  View API Documentation
                </a>
              )}
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedType || !name || createMutation.isPending}
            data-testid="button-submit-data-source"
          >
            {createMutation.isPending ? "Connecting..." : "Connect"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function DataSources() {
  const { toast } = useToast();

  const { data: dataSources = [], isLoading } = useQuery<DataSource[]>({
    queryKey: ["/api/data-sources"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/data-sources/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-sources"] });
      toast({
        title: "Data source removed",
        description: "The data source has been disconnected.",
      });
    },
  });

  const syncMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("POST", `/api/data-sources/${id}/sync`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-sources"] });
      toast({
        title: "Sync started",
        description: "Data sync has been initiated.",
      });
    },
  });

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Data Sources</h1>
          <p className="text-muted-foreground">
            Manage your Amazon and Keepa API connections
          </p>
        </div>
        <AddDataSourceDialog />
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-10 w-10 rounded-lg" />
                <Skeleton className="h-5 w-40 mt-2" />
                <Skeleton className="h-4 w-60 mt-1" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : dataSources.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
            <SiAmazon className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">No data sources connected</h3>
          <p className="text-muted-foreground mt-1 mb-4 max-w-sm">
            Connect your Amazon Vendor Central, Seller Central, Marketing Services, or Keepa accounts to start analyzing your data.
          </p>
          <AddDataSourceDialog />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {dataSources.map((source) => (
            <DataSourceCard
              key={source.id}
              source={source}
              onRefresh={() => syncMutation.mutate(source.id)}
              onDelete={() => deleteMutation.mutate(source.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

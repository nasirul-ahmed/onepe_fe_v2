"use client";

import { useState } from "react";
import Card from "@mui/material/Card";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import { Building2, ChevronRight, Search } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import SkeletonList from "@/components/SkeletonList";
import TextField from "@/components/TextField";
import { useBillers } from "@/hooks/useBills";
import type { AppService } from "@/lib/interfaces/services";
import type { Biller } from "@/services/bills.service";
import { getBillerName } from "../billerNames";
import BillerAvatar from "../components/BillerAvatar";

interface BillersViewProps {
  service: AppService;
  onChoose: (biller: Biller) => void;
}

export default function BillersView({ service, onChoose }: BillersViewProps) {
  const [query, setQuery] = useState("");
  const { data: billers, isFetching, refetch, isError } = useBillers(service.slug);

  const billerName = getBillerName(service);
  const text = query.trim().toLowerCase();
  const matches = billers?.filter(({ name, region }) => `${name} ${region ?? ""}`.toLowerCase().includes(text)) ?? [];

  const renderList = () => {
    if (!billers) {
      return isError ? (
        <ErrorState message="Couldn't load the list." onRetry={() => refetch()} isRetrying={isFetching} />
      ) : (
        <SkeletonList count={5} />
      );
    }
    if (matches.length === 0) {
      return (
        <EmptyState
          icon={Building2}
          message={text ? `No ${billerName} matches "${query.trim()}".` : `No ${billerName} is available right now.`}
        />
      );
    }
    return (
      <Card>
        <List disablePadding aria-label={`Select your ${billerName}`}>
          {matches.map((biller) => (
            <ListItem key={biller.id} disablePadding divider>
              <ListItemButton component="button" onClick={() => onChoose(biller)} className="gap-3">
                <BillerAvatar name={biller.name} />
                <ListItemText primary={biller.name} secondary={biller.region} className="break-words" />
                <ChevronRight size={18} aria-hidden="true" className="shrink-0" />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Card>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <TextField
        aria-label={`Search ${billerName}`}
        type="search"
        name="biller-search"
        autoComplete="off"
        enterKeyHint="search"
        placeholder={`Search ${billerName}`}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        startAdornment={<Search size={18} aria-hidden="true" />}
      />
      <h2 className="text-base font-semibold text-on-surface">{`Select your ${billerName}`}</h2>
      {renderList()}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/shared/icon-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, Pen, PlusCircle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { getTime, getTimeFromString } from "@/lib/utils/dateTimeHelpers";
import {
  useCreateCoverageRequirement,
  useDeleteCoverageRequirement,
  useGetCoverageRequirements,
  useUpdateCoverageRequirement,
} from "../hooks";
import { coverageRequirementFormSchema, WEEKDAY_OPTIONS } from "../schemas";
import { CoverageRequirement, CoverageRequirementFormValues } from "../types";

const EMPTY: CoverageRequirementFormValues = {
  daysOfWeek: [],
  startTime: "",
  endTime: "",
  minHeadcount: 1,
  note: "",
};

const DAY_ORDER = WEEKDAY_OPTIONS.map((d) => d.value as number);

export const formatDays = (days: number[]) => {
  if (days.length === 7) return "Mỗi ngày";
  return [...days]
    .sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b))
    .map((d) => WEEKDAY_OPTIONS.find((o) => o.value === d)?.label ?? String(d))
    .join(", ");
};

const formatRequirement = (r: CoverageRequirement) =>
  `${formatDays(r.daysOfWeek)} · ${getTime(new Date(r.startTime))}–${getTime(
    new Date(r.endTime)
  )} · ≥ ${r.minHeadcount} người`;

export default function CoverageRequirementSection({
  branchId,
  canCreate,
  canUpdate,
  canDelete,
}: {
  branchId: number;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const formId = `coverage-requirement-form-${branchId}`;
  const { data: requirements = [], isLoading } = useGetCoverageRequirements(branchId);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CoverageRequirement | null>(null);

  const form = useForm<CoverageRequirementFormValues>({
    resolver: zodResolver(coverageRequirementFormSchema),
    defaultValues: EMPTY,
  });

  const createMutation = useCreateCoverageRequirement(branchId, form);
  const updateMutation = useUpdateCoverageRequirement(branchId, form);
  const deleteMutation = useDeleteCoverageRequirement(branchId);

  useEffect(() => {
    if (!open) return;
    form.reset(
      editing
        ? {
            daysOfWeek: editing.daysOfWeek,
            startTime: getTime(new Date(editing.startTime)),
            endTime: getTime(new Date(editing.endTime)),
            minHeadcount: editing.minHeadcount,
            note: editing.note ?? "",
          }
        : EMPTY
    );
  }, [open, editing, form]);

  const handleSubmit = (data: CoverageRequirementFormValues) => {
    const payload = {
      daysOfWeek: [...data.daysOfWeek].sort((a, b) => a - b),
      startTime: getTimeFromString(data.startTime).toISOString(),
      endTime: getTimeFromString(data.endTime).toISOString(),
      minHeadcount: data.minHeadcount,
      note: data.note?.trim() ? data.note.trim() : null,
    };
    const close = { onSuccess: () => setOpen(false) };
    if (editing) updateMutation.mutate({ id: editing.id, ...payload }, close);
    else createMutation.mutate({ branchId, ...payload }, close);
  };

  const handleDelete = (r: CoverageRequirement) => {
    if (window.confirm(`Xoá định mức "${formatRequirement(r)}"?`)) {
      deleteMutation.mutate(r.id);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <CardTitle>Định mức theo khoảng giờ</CardTitle>
          <CardDescription>
            Số người tối thiểu cùng có mặt trong một khoảng giờ, vd CN 10:00–16:00 ≥ 3 người.
          </CardDescription>
        </div>
        {canCreate && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Thêm
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : requirements.length === 0 ? (
          <p className="text-sm text-muted-foreground">Chưa có định mức nào.</p>
        ) : (
          <ul className="divide-y rounded-md border">
            {requirements.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 px-3 py-2">
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{formatRequirement(r)}</span>
                  {r.note && <span className="text-xs text-muted-foreground">{r.note}</span>}
                </div>
                <div className="flex gap-1">
                  {canUpdate && (
                    <IconButton
                      type="button"
                      variant="ghost"
                      label={`Sửa ${formatRequirement(r)}`}
                      tooltip="Sửa"
                      onClick={() => {
                        setEditing(r);
                        setOpen(true);
                      }}
                    >
                      <Pen className="h-4 w-4" />
                    </IconButton>
                  )}
                  {canDelete && (
                    <IconButton
                      type="button"
                      label={`Xoá ${formatRequirement(r)}`}
                      tooltip="Xoá"
                      destructive
                      onClick={() => handleDelete(r)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </IconButton>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa định mức" : "Thêm định mức"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form id={formId} onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="daysOfWeek"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ngày áp dụng</FormLabel>
                    <div className="flex flex-wrap gap-1.5">
                      {WEEKDAY_OPTIONS.map((day) => {
                        const selected = field.value.includes(day.value);
                        return (
                          <button
                            key={day.value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() =>
                              field.onChange(
                                selected
                                  ? field.value.filter((v) => v !== day.value)
                                  : [...field.value, day.value]
                              )
                            }
                            className={cn(
                              "h-9 min-w-11 rounded-md border px-2 text-sm font-medium transition-colors",
                              selected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "bg-background hover:bg-muted"
                            )}
                          >
                            {day.label}
                          </button>
                        );
                      })}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-4">
                <FormField
                  control={form.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Từ</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endTime"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Đến</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="minHeadcount"
                render={({ field }) => (
                  <FormItem className="max-w-40">
                    <FormLabel>Tối thiểu (người)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        value={Number.isNaN(field.value) ? "" : field.value}
                        onChange={(e) =>
                          field.onChange(e.target.value ? Number(e.target.value) : NaN)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ghi chú</FormLabel>
                    <FormControl>
                      <Input placeholder="Giờ cao điểm cuối tuần" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Huỷ
            </Button>
            <Button type="submit" form={formId} disabled={isSaving}>
              {isSaving ? "Đang lưu..." : "Lưu"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

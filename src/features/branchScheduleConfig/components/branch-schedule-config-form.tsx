"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { useGetBranchScheduleConfig, useSaveBranchScheduleConfig } from "../hooks";
import { branchScheduleConfigFormSchema } from "../schemas";
import { BranchScheduleConfigFormValues } from "../types";

const EMPTY: BranchScheduleConfigFormValues = {
  maxKhungPerDay: null,
  allowCustomAvailabilityTime: false,
};

export default function BranchScheduleConfigForm({
  branchId,
  canEdit,
}: {
  branchId: number;
  canEdit: boolean;
}) {
  const { data: config, isLoading } = useGetBranchScheduleConfig(branchId);

  const form = useForm<BranchScheduleConfigFormValues>({
    resolver: zodResolver(branchScheduleConfigFormSchema),
    defaultValues: EMPTY,
  });

  useEffect(() => {
    form.reset(
      config
        ? {
            maxKhungPerDay: config.maxKhungPerDay ?? null,
            allowCustomAvailabilityTime: config.allowCustomAvailabilityTime,
          }
        : EMPTY
    );
  }, [config, form]);

  const saveMutation = useSaveBranchScheduleConfig(branchId, config, form);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cấu hình chung</CardTitle>
        <CardDescription>
          {config === null && !isLoading
            ? "Chi nhánh chưa có cấu hình - lưu lần đầu sẽ tạo mới."
            : "Quy tắc xếp ca áp dụng cho cả chi nhánh."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((data) => saveMutation.mutate(data))}
              className="flex flex-col gap-4"
            >
              <FormField
                control={form.control}
                name="maxKhungPerDay"
                render={({ field }) => (
                  <FormItem className="max-w-xs">
                    <FormLabel>Tối đa số khung / người / ngày</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        placeholder="Không giới hạn"
                        disabled={!canEdit}
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(e.target.value ? Number(e.target.value) : null)
                        }
                      />
                    </FormControl>
                    <FormDescription>Để trống nếu không giới hạn.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="allowCustomAvailabilityTime"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center gap-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        disabled={!canEdit}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                      />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Cho phép đăng ký rảnh một phần khung (vd 10-12)
                    </FormLabel>
                  </FormItem>
                )}
              />
              {canEdit && (
                <div>
                  <Button
                    type="submit"
                    disabled={saveMutation.isPending || !form.formState.isDirty}
                  >
                    {saveMutation.isPending ? "Đang lưu..." : "Lưu"}
                  </Button>
                </div>
              )}
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}

// File: components/extra-modules/ExtraModuleForm.tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X } from "lucide-react";
import type {
    ExtraModuleData,
    ExtraModuleType,
} from "@/types/extra-module.type";
import {
    getModuleConfig,
    proficiencyLevels,
    interestCategories,
    awardCategories,
} from "@/lib/extra-modules-config";

import { DATE_ORDER_MESSAGE, isEndBeforeStart } from "@/utils/validations";

interface ExtraModuleFormProps {
    type: ExtraModuleType;
    item?: ExtraModuleData;
    onSubmit: (data: Partial<ExtraModuleData>) => Promise<void>;
    onCancel: () => void;
    loading?: boolean;
}

export function ExtraModuleForm({
    type,
    item,
    onSubmit,
    onCancel,
    loading,
}: ExtraModuleFormProps) {
    const [formData, setFormData] = useState<Record<string, any>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const config = getModuleConfig(type);

    useEffect(() => {
        if (item) {
            // Pre-populate form with existing data
            setFormData(item);
        } else {
            // Initialize with default values
            const defaultData: Record<string, any> = {};
            config.fields.forEach((field) => {
                if (field.name.includes(".")) {
                    const [parent, child] = field.name.split(".");
                    if (!defaultData[parent]) defaultData[parent] = {};
                    defaultData[parent][child] =
                        field.type === "checkbox" ? false : "";
                } else {
                    defaultData[field.name] =
                        field.type === "checkbox" ? false : "";
                }
            });
            setFormData(defaultData);
        }
    }, [item, config.fields]);

    const handleInputChange = (fieldName: string, value: any) => {
        setErrors({});
        if (fieldName.includes(".")) {
            const [parent, child] = fieldName.split(".");
            setFormData((prev) => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value,
                    // Something still ongoing has no end date
                    ...(child === "isOngoing" && value ? { endDate: "" } : {}),
                },
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [fieldName]: value,
            }));
        }
    };

    // Stored dates can carry a time, which date inputs don't accept
    const getDateValue = (fieldName: string): string =>
        String(getFieldValue(fieldName)).slice(0, 10);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        config.fields.forEach((field) => {
            if (
                "required" in field &&
                field.required &&
                !String(getFieldValue(field.name)).trim()
            ) {
                newErrors[field.name] = `${field.label} is required`;
            }
        });
        if (
            isEndBeforeStart(
                getDateValue("period.startDate"),
                getDateValue("period.endDate")
            )
        ) {
            newErrors["period.endDate"] = DATE_ORDER_MESSAGE;
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const renderError = (fieldName: string) =>
        errors[fieldName] && (
            <p
                id={`${fieldName}-error`}
                role="alert"
                className="text-sm text-red-600 dark:text-red-400"
            >
                {errors[fieldName]}
            </p>
        );

    const errorProps = (fieldName: string) =>
        errors[fieldName]
            ? {
                  "aria-invalid": true,
                  "aria-describedby": `${fieldName}-error`,
              }
            : {};

    const getFieldValue = (fieldName: string) => {
        if (fieldName.includes(".")) {
            const [parent, child] = fieldName.split(".");
            return formData[parent]?.[child] || "";
        }
        return formData[fieldName] || "";
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        // Send only the fields on this form. When editing, an emptied field is
        // sent as null so the API clears it; when creating, it's left out.
        const payload: Record<string, any> = {};
        config.fields.forEach(({ name }) => {
            const [parent, child] = name.split(".");
            const value = child ? formData[parent]?.[child] : formData[parent];
            const isEmpty =
                value === "" || value === null || value === undefined;
            if (isEmpty && !item) return;

            const cleanValue = isEmpty ? null : value;
            if (child) {
                payload[parent] = { ...payload[parent], [child]: cleanValue };
            } else {
                payload[parent] = cleanValue;
            }
        });

        await onSubmit(payload as Partial<ExtraModuleData>);
    };

    const renderField = (field: any) => {
        const fieldValue = getFieldValue(field.name);

        switch (field.type) {
            case "text":
            case "url":
                return (
                    <div key={field.name} className="space-y-2">
                        <Label htmlFor={field.name}>
                            {field.label}
                            {field.required && (
                                <span className="text-red-600 dark:text-red-400 ml-1">*</span>
                            )}
                        </Label>
                        <Input
                            id={field.name}
                            type={field.type}
                            value={fieldValue}
                            onChange={(e) =>
                                handleInputChange(field.name, e.target.value)
                            }
                            required={field.required}
                            {...errorProps(field.name)}
                        />
                        {renderError(field.name)}
                    </div>
                );

            case "date":
                return (
                    <div key={field.name} className="space-y-2">
                        <Label htmlFor={field.name}>
                            {field.label}
                            {field.required && (
                                <span className="text-red-600 dark:text-red-400 ml-1">*</span>
                            )}
                        </Label>
                        <Input
                            id={field.name}
                            type="date"
                            value={getDateValue(field.name)}
                            onChange={(e) =>
                                handleInputChange(field.name, e.target.value)
                            }
                            required={field.required}
                            disabled={
                                field.name === "period.endDate" &&
                                Boolean(formData.period?.isOngoing)
                            }
                            {...errorProps(field.name)}
                        />
                        {renderError(field.name)}
                    </div>
                );

            case "textarea":
                return (
                    <div key={field.name} className="space-y-2">
                        <Label htmlFor={field.name}>
                            {field.label}
                            {field.required && (
                                <span className="text-red-600 dark:text-red-400 ml-1">*</span>
                            )}
                        </Label>
                        <Textarea
                            id={field.name}
                            value={fieldValue}
                            onChange={(e) =>
                                handleInputChange(field.name, e.target.value)
                            }
                            required={field.required}
                            rows={3}
                        />
                    </div>
                );

            case "checkbox":
                return (
                    <div
                        key={field.name}
                        className="flex items-center space-x-2"
                    >
                        <Checkbox
                            id={field.name}
                            checked={fieldValue}
                            onCheckedChange={(checked) =>
                                handleInputChange(field.name, checked)
                            }
                        />
                        <Label htmlFor={field.name}>{field.label}</Label>
                    </div>
                );

            case "select":
                const getSelectOptions = () => {
                    if (field.options) return field.options;
                    if (field.name === "proficiency")
                        return proficiencyLevels.map((p) => p.value);
                    if (field.name === "category" && type === "interest")
                        return interestCategories;
                    if (field.name === "category" && type === "award-honor")
                        return awardCategories;
                    return [];
                };

                return (
                    <div key={field.name} className="space-y-2">
                        <Label htmlFor={field.name}>
                            {field.label}
                            {field.required && (
                                <span className="text-red-600 dark:text-red-400 ml-1">*</span>
                            )}
                        </Label>
                        <Select
                            key={fieldValue}
                            value={fieldValue}
                            onValueChange={(value) =>
                                handleInputChange(field.name, value)
                            }
                        >
                            <SelectTrigger
                                id={field.name}
                                {...errorProps(field.name)}
                            >
                                <SelectValue
                                    placeholder={`Select ${field.label.toLowerCase()}`}
                                />
                            </SelectTrigger>
                            <SelectContent>
                                {getSelectOptions().map((option: any) => (
                                    <SelectItem key={option} value={option}>
                                        {option}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {renderError(field.name)}
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>
                    {item ? `Edit ${config.title}` : `Add New ${config.title}`}
                </CardTitle>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onCancel}
                    aria-label="Close form"
                >
                    <X className="h-4 w-4" />
                </Button>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {config.fields.map(renderField)}

                    <div className="flex justify-end gap-2 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCancel}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Saving..." : item ? "Update" : "Create"}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

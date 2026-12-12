// app/integration/page.tsx
"use client";

import { useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Copy, ExternalLink, Globe, Code } from "lucide-react";
import { PublicUrlsList } from "@/components/custom/integration/PublicUrlsList";
import { UsageGuide } from "@/components/custom/integration/UsageGuide";
import { toast } from "sonner";

export default function IntegrationPage() {
    const [selectedUrl, setSelectedUrl] = useState("");

    const availableUrls = [
        {
            entity: "education",
            description: "Get education data",
            endpoint: "/public/education",
        },
        {
            entity: "experience",
            description: "Get experience data",
            endpoint: "/public/experience",
        },
        {
            entity: "skill",
            description: "Get skill data",
            endpoint: "/public/skill",
        },
        {
            entity: "project",
            description: "Get project data",
            endpoint: "/public/project",
        },
        {
            entity: "certification",
            description: "Get certification data",
            endpoint: "/public/certification",
        },
        {
            entity: "blog",
            description: "Get blog data",
            endpoint: "/public/blog",
        },
        {
            entity: "socialProfile",
            description: "Get social profile data",
            endpoint: "/public/socialProfile",
        },
        {
            entity: "award",
            description: "Get award & honor data",
            endpoint: "/public/extra/award-honor",
        },
        {
            entity: "extracurricular",
            description: "Get extracurricular data",
            endpoint: "/public/extra/extracurricular",
        },
        {
            entity: "language",
            description: "Get language data",
            endpoint: "/public/extra/language",
        },
        {
            entity: "volunteering",
            description: "Get volunteering data",
            endpoint: "/public/extra/volunteering",
        },
        {
            entity: "interest",
            description: "Get interest data",
            endpoint: "/public/extra/interest",
        },
    ];

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard!");
    };

    const getFullUrl = (endpoint: string) => {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
        return `${baseUrl.trim().replace(/\/+$/, "")}${endpoint}`;
    };

    return (
        <div className="container mx-auto py-6 sm:py-8 px-4 max-w-4xl">
            <div className="mb-6 sm:mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                    Public API Integration
                </h1>
                <p className="text-muted-foreground">
                    Read your data from any endpoint below. Send your API key
                    and secret in the X-API-Key and X-API-Secret request
                    headers.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Available Public URLs */}
                <div className="lg:col-span-2">
                    <PublicUrlsList
                        urls={availableUrls}
                        onCopy={copyToClipboard}
                        onSelect={setSelectedUrl}
                        getFullUrl={getFullUrl}
                    />
                </div>

                {/* Usage Guide */}
                <div className="space-y-6">
                    <UsageGuide selectedUrl={selectedUrl} />

                    <Alert>
                        <Globe className="h-4 w-4" />
                        <AlertDescription>
                            All endpoints return JSON format only. Send your API
                            key and secret as request headers, never in the URL.
                        </AlertDescription>
                    </Alert>
                </div>
            </div>
        </div>
    );
}

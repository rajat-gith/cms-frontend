import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ExtraModuleList } from "@/components/custom/extra/ExtraModuleList";
import { extraModulesConfig } from "@/lib/extra-modules-config";
import type { ExtraModuleType } from "@/types/extra-module.type";

interface PageProps {
    params: Promise<{
        type: string;
    }>;
}

export default async function ExtraModuleTypePage({ params }: PageProps) {
    const { type } = await params;

    if (!Object.keys(extraModulesConfig).includes(type)) {
        notFound();
    }

    return (
        <div className="container mx-auto px-4 py-8 space-y-4">
            <Button variant="ghost" asChild>
                <Link href="/dashboard/extra">← Back to Extras</Link>
            </Button>
            <ExtraModuleList type={type as ExtraModuleType} />
        </div>
    );
}

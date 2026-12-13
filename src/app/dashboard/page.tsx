"use client";

import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSetupProgress } from "@/hooks/useSetupProgress";
import { useUserStore, type UserModules } from "@/store/user.store";
import { cn } from "@/lib/utils";

const CONTENT: { label: string; key?: keyof UserModules; href: string }[] = [
    { label: "Projects", key: "projects", href: "/dashboard/projects" },
    { label: "Experience", key: "experiences", href: "/dashboard/experience" },
    { label: "Education", key: "education", href: "/dashboard/education" },
    { label: "Skills", key: "skills", href: "/dashboard/skills" },
    {
        label: "Certifications",
        key: "certification",
        href: "/dashboard/certification",
    },
    { label: "Blogs", key: "blogs", href: "/dashboard/blog" },
    {
        label: "Social profiles",
        key: "socialProfiles",
        href: "/dashboard/socialProfile",
    },
    { label: "Languages, awards and more", href: "/dashboard/extra" },
];

export default function DashboardPage() {
    const progress = useSetupProgress();
    const firstName = useUserStore((s) => s.userProfile?.first_name);

    const steps = [
        {
            title: "Fill in your profile",
            detail: "Add your name and a short introduction.",
            isDone: progress.hasProfile,
            href: "/profile",
            action: "Open profile",
        },
        {
            title: "Add your first entry",
            detail: "Start with the project you'd most like people to see.",
            isDone: progress.hasContent,
            href: "/dashboard/projects",
            action: "Add a project",
        },
        {
            title: "Generate an API key",
            detail: "Your website uses it to read your content. Copy the secret straight away, because it's only shown once.",
            isDone: progress.hasApiKey,
            href: "/dashboard/generateApiKey",
            action: "Open API Keys",
        },
        {
            title: "Connect your website",
            detail: "Copy an address and a code example into your site. This step is ticked after the first request with your key.",
            isDone: progress.hasUsedApiKey,
            href: "/dashboard/integration",
            action: "See examples",
        },
    ];

    const isReady = progress.status === "ready";
    const nextStep = isReady ? steps.find((step) => !step.isDone) : undefined;

    return (
        <div className="mx-auto max-w-4xl space-y-12 py-4 sm:px-6 sm:py-8">
            <section>
                <h1 className="break-words text-3xl font-bold tracking-tight">
                    {firstName ? `Welcome, ${firstName}` : "Welcome"}
                </h1>
                <p className="mt-2 text-muted-foreground" aria-live="polite">
                    {progress.status === "loading" && "Checking your progress…"}
                    {progress.status === "error" &&
                        "We couldn't check your progress, but every link below still works."}
                    {isReady &&
                        (nextStep
                            ? `Next step: ${nextStep.title}.`
                            : "You're all set up. Edits you make here are served to your website by the API.")}
                </p>
                {progress.status === "error" && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={progress.retry}
                        className="mt-3 cursor-pointer"
                    >
                        Try again
                    </Button>
                )}

                <ol className="mt-6 divide-y overflow-hidden rounded-xl border bg-card">
                    {steps.map((step, index) => {
                        const isDone = isReady && step.isDone;
                        const isNext = step === nextStep;

                        return (
                            <li
                                key={step.title}
                                aria-current={isNext ? "step" : undefined}
                                className={cn(
                                    "flex flex-col gap-4 p-5 sm:flex-row sm:items-center",
                                    isNext && "bg-muted"
                                )}
                            >
                                <div className="flex min-w-0 flex-1 gap-4">
                                    <span
                                        className={cn(
                                            "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
                                            isDone &&
                                                "border-transparent bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
                                            isNext &&
                                                "border-transparent bg-primary text-primary-foreground"
                                        )}
                                    >
                                        {isDone ? (
                                            <Check
                                                className="size-4"
                                                role="img"
                                                aria-label="Done"
                                            />
                                        ) : (
                                            index + 1
                                        )}
                                    </span>
                                    <div className="min-w-0 pt-1">
                                        <h2 className="font-semibold">
                                            {step.title}
                                        </h2>
                                        <p className="mt-0.5 text-sm text-muted-foreground">
                                            {step.detail}
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant={isNext ? "default" : "outline"}
                                    size="sm"
                                    className="ml-12 self-start sm:ml-0 sm:self-center"
                                    asChild
                                >
                                    <Link href={step.href}>{step.action}</Link>
                                </Button>
                            </li>
                        );
                    })}
                </ol>
            </section>

            <section>
                <h2 className="text-xl font-semibold">Your content</h2>
                <p className="mt-1 text-muted-foreground">
                    Open a section to add, edit or delete entries.
                </p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {CONTENT.map(({ label, key, href }) => {
                        const count = key ? progress.getCount(key) : 0;

                        return (
                            <li key={label}>
                                <Link
                                    href={href}
                                    className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3 outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <span className="min-w-0 flex-1 font-medium">
                                        {label}
                                    </span>
                                    {key && isReady && (
                                        <span className="text-sm text-muted-foreground">
                                            {count === 0
                                                ? "Nothing yet"
                                                : `${count} added`}
                                        </span>
                                    )}
                                    <ChevronRight
                                        aria-hidden
                                        className="size-4 shrink-0 text-muted-foreground"
                                    />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </section>
        </div>
    );
}

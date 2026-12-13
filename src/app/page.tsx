"use client";

import Link from "next/link";
import {
    Award,
    BookOpen,
    Briefcase,
    Code,
    FileText,
    GraduationCap,
    UserCheck,
    Users,
} from "lucide-react";
import { PortfolioDemo } from "@/components/landing/PortfolioDemo";
import { Button } from "@/components/ui/button";
import { useIsSignedIn } from "@/hooks/useIsSignedIn";

const SETUP_STEPS = [
    {
        title: "Create an account",
        detail: "Sign up with your email address or your Google account.",
        link: { label: "Open Getting Started", href: "/dashboard" },
    },
    {
        title: "Add your content",
        detail: "Start with one project or job. You can fill in the rest whenever you like.",
        link: { label: "Add a project", href: "/dashboard/projects" },
    },
    {
        title: "Generate an API key",
        detail: "It takes one click on the API Keys page. Copy the secret straight away, because it's only shown once.",
        link: { label: "Open API Keys", href: "/dashboard/generateApiKey" },
    },
    {
        title: "Connect your website",
        detail: "Request your content from your site's server. The Integration page lists every address, with examples in JavaScript, cURL and Python.",
        link: { label: "Open Integration", href: "/dashboard/integration" },
    },
];

const CONTENT_TYPES = [
    {
        name: "Projects",
        detail: "What you built, with links and team members",
        icon: BookOpen,
        href: "/dashboard/projects",
    },
    {
        name: "Experience",
        detail: "Jobs, internships and freelance work",
        icon: Briefcase,
        href: "/dashboard/experience",
    },
    {
        name: "Education",
        detail: "Courses, grades and coursework",
        icon: GraduationCap,
        href: "/dashboard/education",
    },
    {
        name: "Skills",
        detail: "What you know, and how well",
        icon: Code,
        href: "/dashboard/skills",
    },
    {
        name: "Certifications",
        detail: "Credentials and their expiry dates",
        icon: Award,
        href: "/dashboard/certification",
    },
    {
        name: "Blogs",
        detail: "Posts you write in the editor",
        icon: FileText,
        href: "/dashboard/blog",
    },
    {
        name: "Social profiles",
        detail: "Your contact details and links",
        icon: Users,
        href: "/dashboard/socialProfile",
    },
    {
        name: "Extras",
        detail: "Languages, awards, volunteering and interests",
        icon: UserCheck,
        href: "/dashboard/extra",
    },
];

const REQUEST_EXAMPLE = `const res = await fetch(
  "https://<api-address>/public/project",
  {
    headers: {
      "X-API-Key": process.env.CMS_KEY,
      "X-API-Secret": process.env.CMS_SECRET,
    },
  }
);

const { data } = await res.json();`;

export default function Home() {
    const isSignedIn = useIsSignedIn();

    const mainAction = (
        <Button size="lg" asChild>
            {isSignedIn ? (
                <Link href="/dashboard">Go to your dashboard</Link>
            ) : (
                <Link href="/auth/signup">Create your account</Link>
            )}
        </Button>
    );

    return (
        <div className="min-h-full bg-background text-foreground">
            <div className="mx-auto max-w-6xl space-y-20 px-4 py-12 sm:space-y-28 sm:px-6 sm:py-16">
                <section>
                    <div className="max-w-3xl">
                        <h1 className="text-balance text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl md:text-6xl">
                            Update your portfolio without touching its code
                        </h1>
                        <p className="mt-5 max-w-2xl text-pretty text-lg text-muted-foreground">
                            Keep your projects, experience, skills and blog
                            posts in one dashboard. Your website reads them
                            from an API, so you edit them here instead of in
                            your site&apos;s files.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            {mainAction}
                            <Button size="lg" variant="outline" asChild>
                                <a href="#setup">See the setup steps</a>
                            </Button>
                        </div>
                        {!isSignedIn && (
                            <p className="mt-4 text-sm text-muted-foreground">
                                Already have an account?{" "}
                                <Link
                                    href="/auth/login"
                                    className="font-medium text-foreground underline underline-offset-4"
                                >
                                    Log in
                                </Link>
                            </p>
                        )}
                    </div>

                    <div className="mt-12">
                        <h2 className="text-xl font-semibold">Try it here</h2>
                        <p className="mb-5 mt-1 text-muted-foreground">
                            Change any field in the form and watch the other
                            two panels follow.
                        </p>
                        <PortfolioDemo />
                    </div>
                </section>

                <section id="setup" className="scroll-mt-8">
                    <h2 className="text-balance text-3xl font-bold tracking-tight">
                        Four steps to get set up
                    </h2>
                    <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
                        <ol>
                            {SETUP_STEPS.map((step, index) => (
                                <li
                                    key={step.title}
                                    className="relative flex gap-4 pb-8 last:pb-0"
                                >
                                    {index < SETUP_STEPS.length - 1 && (
                                        <span
                                            aria-hidden
                                            className="absolute bottom-0 left-4 top-8 w-px bg-border"
                                        />
                                    )}
                                    <span
                                        aria-hidden
                                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                                    >
                                        {index + 1}
                                    </span>
                                    <div className="pt-1">
                                        <h3 className="font-semibold">
                                            {step.title}
                                        </h3>
                                        <p className="mt-1 text-muted-foreground">
                                            {step.detail}
                                        </p>
                                        {isSignedIn && (
                                            <Link
                                                href={step.link.href}
                                                className="mt-2 inline-block text-sm font-medium underline underline-offset-4"
                                            >
                                                {step.link.label}
                                            </Link>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ol>

                        <div className="min-w-0">
                            <h3 className="font-semibold">
                                What step 4 looks like
                            </h3>
                            <pre className="mt-3 overflow-x-auto rounded-xl border bg-muted p-5 font-mono text-sm leading-relaxed">
                                {REQUEST_EXAMPLE}
                            </pre>
                            <p className="mt-3 text-sm text-muted-foreground">
                                You need a website that can make requests like
                                this one. Keep the secret on the server, never
                                in code that runs in the browser.
                            </p>
                        </div>
                    </div>
                </section>

                <section>
                    <h2 className="text-balance text-3xl font-bold tracking-tight">
                        What you can keep here
                    </h2>
                    <ul className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
                        {CONTENT_TYPES.map(
                            ({ name, detail, icon: Icon, href }) => (
                                <li key={name}>
                                    <Icon
                                        aria-hidden
                                        className="mb-2 size-5 text-muted-foreground"
                                    />
                                    <h3 className="font-semibold">
                                        {isSignedIn ? (
                                            <Link
                                                href={href}
                                                className="underline underline-offset-4"
                                            >
                                                {name}
                                            </Link>
                                        ) : (
                                            name
                                        )}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {detail}
                                    </p>
                                </li>
                            )
                        )}
                    </ul>
                </section>

                <section className="flex flex-col items-start gap-6 border-t pt-12 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-balance text-2xl font-bold tracking-tight">
                            Start with one project
                        </h2>
                        <p className="mt-1 text-muted-foreground">
                            A checklist in the dashboard shows you what to do
                            next.
                        </p>
                    </div>
                    {mainAction}
                </section>
            </div>
        </div>
    );
}

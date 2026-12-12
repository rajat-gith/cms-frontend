import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	images: {
		domains: ["res.cloudinary.com"],
	},
	async redirects() {
		return [
			{
				source: "/auth/register",
				destination: "/auth/signup",
				permanent: false,
			},
		];
	},
};

export default nextConfig;

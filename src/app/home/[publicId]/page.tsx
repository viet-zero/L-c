import PublicSpace from "./public-space";
export default async function Page({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params;
  return <PublicSpace publicId={publicId} />;
}

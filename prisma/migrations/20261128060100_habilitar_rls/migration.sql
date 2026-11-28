-- Supabase expone las tablas del esquema "public" a través de su Data API (PostgREST).
-- Con RLS activado y sin políticas, esa API no puede leer ni escribir nada
-- (por ejemplo, los hashes de contraseña de "User" o las conversaciones).
-- La aplicación no se ve afectada: Prisma se conecta como el dueño de las tablas,
-- que no está sujeto a RLS. La autorización por usuario y rol se valida en el backend.
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Conversation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Message" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MealPlan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AssistantConfig" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;

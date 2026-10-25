-- CreateTable
CREATE TABLE "public"."food" (
    "fdc_id" INTEGER NOT NULL,
    "description" TEXT,
    "food_category_id" INTEGER,

    CONSTRAINT "food_pkey" PRIMARY KEY ("fdc_id")
);

-- CreateTable
CREATE TABLE "public"."food_nutrient" (
    "id" INTEGER,
    "fdc_id" INTEGER,
    "nutrient_id" INTEGER,
    "amount" DOUBLE PRECISION
);

-- CreateTable
CREATE TABLE "public"."food_portion" (
    "id" SERIAL NOT NULL,
    "fdc_id" INTEGER,
    "amount" DOUBLE PRECISION,
    "unit" INTEGER,
    "grams" DOUBLE PRECISION,

    CONSTRAINT "food_portion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."measure_unit" (
    "id" INTEGER NOT NULL,
    "name" TEXT,

    CONSTRAINT "measure_unit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."nutrient" (
    "id" INTEGER NOT NULL,
    "name" TEXT,
    "unit_name" VARCHAR(5),

    CONSTRAINT "nutrient_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."food_portion" ADD CONSTRAINT "food_portion_fdc_id_fkey" FOREIGN KEY ("fdc_id") REFERENCES "public"."food"("fdc_id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."food_portion" ADD CONSTRAINT "food_portion_unit_fkey" FOREIGN KEY ("unit") REFERENCES "public"."measure_unit"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;


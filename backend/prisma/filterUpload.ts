import { prisma } from '../db/connection'
import { Prisma } from '../generated/prisma/client';

async function filterUpload(){
    const glutenNames = ["bread", "flour, bread", "flour, wheat", "spelt", "semolina", "00", "rye", "barley", "breaded"];
    const dairyNames = ["lowfat", "nonfat", "milk, whole", "2%", "cheese", "butter, stick", "buttermilk", "yogurt", "cream"];  
    const veganNames = ["beef", "chicken", "pork", "turkey", "egg", "ham", "fish", "crustaceans", "lamb", "bison", "anchovies", "cod", "lobster", "halibut", "mahi mahi", "scallops", "sea bass", "snapper", "crab", "squid", "tuna"]; // dairy alrdy done
    const vegan = [...veganNames, ...dairyNames]; 
    // query all food names that match the array
    // update to true for each
    const grows = await prisma.food.findMany({
        where: {
            OR: glutenNames.map((s) => ({
                description: { contains: s, mode: 'insensitive' },
            })),
            NOT: {
                description: { contains: 'fryer', mode: 'insensitive' as const },
            },
        },
    });

    const dExclude = ["creamy", "20%"];

    const drows = await prisma.food.findMany({
        where: {
            OR: dairyNames.map((s) => ({
                description: { contains: s, mode: 'insensitive' },
            })),
            NOT: dExclude.map((s) => ({
                description: { contains: s, mode: 'insensitive' as const },
            })),
        },
    });

    const vExclude = [...dExclude, "eggplant"]

    const vrows = await prisma.food.findMany({
        where: {
            OR: vegan.map((s) => ({
                description: { contains: s, mode: 'insensitive' },
            })),
            NOT: vExclude.map((s) => ({
                description: { contains: s, mode: 'insensitive' as const },
            })),
        },
    });

    const gids = grows.map(({ fdc_id }) => fdc_id);
    const dids = drows.map(({ fdc_id }) => fdc_id);
    const vids = vrows.map(({ fdc_id }) => fdc_id);
    const result = await prisma.food.updateMany({
        where: { fdc_id: { in: gids } },
        data: { glutenFree: false },
    });
    const result2 = await prisma.food.updateMany({
        where: { fdc_id: { in: dids } },
        data: { dairyFree: false },
    });
    const result3 = await prisma.food.updateMany({
        where: { fdc_id: { in: vids } },
        data: { vegan: false },
    });

    
    console.log(result);
    console.log(result2);
    console.log(result3);
}

filterUpload()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
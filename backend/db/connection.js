"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
var dotenv_1 = require("dotenv");
var path_1 = require("path");
var client_1 = require("../generated/prisma/client");
var adapter_pg_1 = require("@prisma/adapter-pg");
dotenv_1.default.config({ path: path_1.default.resolve(process.cwd(), '.env') });
var adapter = new adapter_pg_1.PrismaPg({
    connectionString: process.env.connectionstring,
});
exports.prisma = new client_1.PrismaClient({ adapter: adapter });

import dotenv from 'dotenv'
import {createClient} from 'redis'

dotenv.config()

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

const redis = createClient({url: redisUrl})

async function run()
{
    // open connection to redis server
    await redis.connect()
    console.log("connected to redis")
    console.log("ping", await redis.ping())

    // =========================
  // STRING DATA TYPE
  // =========================

  const stringKey = "demo:page_views";

  await redis.set(stringKey, "100");

  const pageviews = await redis.get(stringKey);

  console.log("Page views:", pageviews);

  // Redis strings can also work like counters

  const afterIncr = await redis.incr(stringKey);

  console.log("After increment:", afterIncr);

  // =========================
  // HASH DATA TYPE
  // =========================

  const userKey = "user:123";

  // Create a hash
  await redis.hSet(userKey, { id: 123, name: "Anubhav", email: "anubhav@gmail.com", age: "25", profileViews: "0" });

  // Get one field
  const name = await redis.hGet(userKey, "name");

  console.log("Name:", name);

  // Get all fields
  const user = await redis.hGetAll(userKey);

  console.log("User:", user);

  // Update one field
  await redis.hSet(userKey, "age", "26");

  const age = await redis.hGet(userKey, "age");
  console.log(age);

  // Increment a field
  const views = await redis.hIncrBy(userKey,"profileViews",5);

  console.log("Profile views:", views);

  // =========================
// REDIS LIST
// =========================

  const listKey = "demo:notifications";

  // Add items to the right side
  await redis.rPush(listKey, "Welcome!");
  await redis.rPush(listKey, "Your profile is complete");
  await redis.rPush(listKey, "You received a new message");

  // Get all items
  const notifications = await redis.lRange(listKey, 0, -1);

  console.log("All notifications:");
  console.log(notifications);

  // Add an item to the left
  await redis.lPush(listKey, "Important notification");

  console.log("After LPUSH:", await redis.lRange(listKey, 0, -1));

  // Remove from left
  const leftItem = await redis.lPop(listKey);

  console.log("Removed from left:", leftItem);

  // Remove from right
  const rightItem = await redis.rPop(listKey);

  console.log("Removed from right:", rightItem);

  // Final list
  console.log("Final list:", await redis.lRange(listKey, 0, -1));

  // =========================
// REDIS SET DATA TYPE
// =========================

  const setKey = "demo:skills";

  // Add members
  await redis.sAdd(setKey, "JavaScript");
  await redis.sAdd(setKey, "Redis");
  await redis.sAdd(setKey, "Node.js");

  // Try adding duplicate
  await redis.sAdd(setKey, "Redis");

  // Get all members
  const skills = await redis.sMembers(setKey);

  console.log("Skills:", skills);

  // Check membership
  const hasRedis = await redis.sIsMember(setKey,"Redis");

  console.log("Has Redis?", hasRedis);

  // Count unique members
  const count = await redis.sCard(setKey);

  console.log("Total skills:", count);

  // Remove member
  await redis.sRem(setKey, "Redis");

  console.log("After removing Redis:", await redis.sMembers(setKey));

  // =========================
// REDIS TTL / EXPIRATION
// =========================

  const ttlKey = "demo:temporary_message";

  // Set key with expiry of 60 seconds
  await redis.set( ttlKey, "Hello Anubhav!", { EX: 60 });

  // Check value
  const value = await redis.get(ttlKey);
  console.log("Value:", value);

  // Check remaining TTL
  const remainingTime = await redis.ttl(ttlKey);

  console.log("Remaining TTL:", remainingTime, "seconds");

  await redis.quit();

}

run().catch((error) => 
{
  console.error("demo failed:", error);
  process.exit(1);
});

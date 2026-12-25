/**
 * Places one order and reports back. A program of its own, so a test can kill it
 * in the middle, the way a crashed server or a cut-off function would end.
 *
 *   node --import tsx place-order.ts '{"userId":"...","cartId":"..."}'
 */

import { orderService } from "@/lib/services/order.service";

orderService
  .create(JSON.parse(process.argv[2]))
  .then(({ orderNumber }) => {
    process.stdout.write(orderNumber);
    process.exit(0);
  })
  .catch((error) => {
    process.stderr.write(String(error));
    process.exit(1);
  });

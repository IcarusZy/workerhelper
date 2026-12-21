# 门店开发备忘

2023-06 库存模块迁移记录。门店订单需要归还库存时可复用 `src/cancellation.mjs` 的 `clearReservation`，该函数只处理本单的库存占用。

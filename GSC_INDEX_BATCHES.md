# GSC 手动申请索引批次台账

> 背景：2026-11-30 Coverage 导出 622 未索引（404×465 / 重复×109 / 已抓取未索引×23 / 已发现未索引×9 / 其他×16）。
> 手动申请名额 ~10/天。记录每批申请清单，防丢失。

## 第 1 批（~11/30-12/1，清单未落盘，失传）
- 已由用户在 GSC 手工申请，URL 未记录（教训：清单必须即日落盘本文件）

## 第 2 批（2026-12-01 检查确认，待用户 GSC 申请）
A 组择日长尾页（URL 检查 = URL is unknown to Google / 未发现）：
1. /guide/auspicious-dates/grand-opening-april-2027
2. /guide/auspicious-dates/housewarming-may-2027
3. /guide/auspicious-dates/grand-opening-november-2027
4. /guide/auspicious-dates/grand-opening-december-2027
5. /guide/auspicious-dates/housewarming-november-2027
6. /guide/auspicious-dates/housewarming-december-2027
B 组 insights（页面慢 3.8-6.6s，可能暂时不收）：
7. /insights/dragon-2027-fortune
8. /insights/pig-2027-fortune
9. /ru/insights/dragon-2027-fortune
10. /ru/insights/pig-2027-fortune

## 第 3 批（候选，待检查确认）
- grand-opening/housewarming 其余月份（1/2/3/6/7/8/9/10 月 × 2 事件 ≈ 16 个）——模式显示整个系列未被发现
- 根因待修（12/3 议程）：两个事件类型页面疑似全站无内链入口 → 检查 auspicious-dates 枢纽页链接覆盖，补内链让 Google 自然发现

## 备注
- 检查方式：URL Inspection API（服务账号，走本地代理 7890）
- insights 4 篇（en/ru）在 12/3 修速度+内链后再观察收录

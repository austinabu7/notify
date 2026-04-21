package com.notify.controller;

import com.notify.model.NetworkEvent;
import com.notify.service.ElasticsearchQueryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
public class DashboardController {

    private final ElasticsearchQueryService queryService;

    public DashboardController(ElasticsearchQueryService queryService) {
        this.queryService = queryService;
    }

    /**
     * Notifications endpoint — 2 modes:
     *
     * MODE 1 (page load + refresh + clear filter):
     *   GET /notifications
     *   GET /notifications?lastSeenTime=...
     *
     * MODE 2 (time filter applied):
     *   GET /notifications?fromTime=...&toTime=...
     *   GET /notifications?fromTime=...&toTime=...&lastSeenTime=...
     */
    @GetMapping("/notifications")
    public ResponseEntity<Map<String, Object>> getNotifications(
            @RequestParam(required = false) String lastSeenTime,
            @RequestParam(required = false) String fromTime,
            @RequestParam(required = false) String toTime
    ) {
        boolean isFiltered = fromTime != null && !fromTime.isEmpty()
                && toTime != null && !toTime.isEmpty();

        // Fetch from ES
        List<NetworkEvent> events;
        if (isFiltered) {
            events = queryService.fetchNotificationsInRange(fromTime, toTime);
        } else {
            events = queryService.fetchLatestNotifications();
        }

        // Build response with read/unread state
        int unreadCount = 0;
        List<Map<String, Object>> items = new ArrayList<>();

        for (NetworkEvent event : events) {
            boolean isUnread = lastSeenTime == null || lastSeenTime.isEmpty()
                    || (event.getEventTime() != null
                    && event.getEventTime().compareTo(lastSeenTime) > 0);

            if (isUnread) unreadCount++;

            Map<String, Object> item = new HashMap<>();
            item.put("id", event.getId());
            item.put("iccid", event.getIccid());
            item.put("eventName", event.getEventName());
            item.put("companyName", event.getCompanyName());
            item.put("eventTime", event.getEventTime());
            item.put("unread", isUnread);
            items.add(item);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("data", items);
        response.put("totalCount", events.size());
        response.put("unreadCount", unreadCount);
        response.put("filtered", isFiltered);

        return ResponseEntity.ok(response);
    }

    /**
     * Dashboard — paginated table
     */
    @GetMapping("/networkevents")
    public ResponseEntity<Map<String, Object>> getNetworkEvents(
            @RequestParam(defaultValue = "0") int page
    ) {
        if (page < 0) return ResponseEntity.badRequest().build();

        List<NetworkEvent> events = queryService.fetchDashboardEvents(page);
        long totalCount = queryService.getTotalCount();
        int pageSize = 10;
        int totalPages = Math.max(1, (int) Math.ceil((double) totalCount / pageSize));

        Map<String, Object> response = new HashMap<>();
        response.put("data", events);
        response.put("page", page);
        response.put("pageSize", pageSize);
        response.put("totalRecords", totalCount);
        response.put("totalPages", totalPages);

        return ResponseEntity.ok(response);
    }

    /**
     * Detail page
     */
    @GetMapping("/networkevents/{id}")
    public ResponseEntity<NetworkEvent> getEventDetail(@PathVariable String id) {
        if (id == null || id.isBlank()) return ResponseEntity.badRequest().build();
        NetworkEvent event = queryService.fetchEventById(id);
        if (event == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(event);
    }
}
package com.notify.service;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.SortOrder;
import co.elastic.clients.elasticsearch.core.SearchRequest;
import co.elastic.clients.elasticsearch.core.SearchResponse;
import co.elastic.clients.elasticsearch.core.search.Hit;
import com.notify.model.NetworkEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class ElasticsearchQueryService {

    private static final Logger log = LoggerFactory.getLogger(ElasticsearchQueryService.class);

    private final ElasticsearchClient esClient;
    private final String indexName;
    private final int pageSize;

    public ElasticsearchQueryService(
            ElasticsearchClient esClient,
            @Value("${notification.index}") String indexName,
            @Value("${notification.page-size}") int pageSize
    ) {
        this.esClient = esClient;
        this.indexName = indexName;
        this.pageSize = pageSize;
    }

    /**
     * Fetch latest events for notification dropdown.
     * Called on: page load, refresh click, clear filter.
     * Simple match_all, sorted by time DESC, latest 200.
     */
    public List<NetworkEvent> fetchLatestNotifications() {
        try {
            SearchRequest request = SearchRequest.of(s -> s
                    .index(indexName)
                    .size(200)
                    .sort(sort -> sort.field(f -> f.field("event_time").order(SortOrder.Desc)))
                    .query(q -> q.matchAll(m -> m))
            );
            return executeSearch(request);
        } catch (Exception e) {
            log.error("fetchLatestNotifications error: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /**
     * Fetch events within a specific time range.
     * Called on: apply time filter.
     * Range query on event_time, sorted by time DESC.
     */
    public List<NetworkEvent> fetchNotificationsInRange(String fromTime, String toTime) {
        try {
            SearchRequest request = SearchRequest.of(s -> s
                    .index(indexName)
                    .size(500)
                    .sort(sort -> sort.field(f -> f.field("event_time").order(SortOrder.Desc)))
                    .query(q -> q.range(r -> r
                            .date(d -> d
                                    .field("event_time")
                                    .gte(fromTime)
                                    .lte(toTime)
                            )
                    ))
            );
            return executeSearch(request);
        } catch (Exception e) {
            log.error("fetchNotificationsInRange error: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /**
     * Dashboard: paginated events for table.
     */
    public List<NetworkEvent> fetchDashboardEvents(int page) {
        try {
            SearchRequest request = SearchRequest.of(s -> s
                    .index(indexName)
                    .from(page * pageSize)
                    .size(pageSize)
                    .sort(sort -> sort.field(f -> f.field("event_time").order(SortOrder.Desc)))
                    .query(q -> q.matchAll(m -> m))
            );
            return executeSearch(request);
        } catch (Exception e) {
            log.error("fetchDashboardEvents error: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /**
     * Total count for pagination.
     */
    public long getTotalCount() {
        try {
            SearchRequest request = SearchRequest.of(s -> s
                    .index(indexName)
                    .size(0)
                    .query(q -> q.matchAll(m -> m))
            );
            SearchResponse<NetworkEvent> response = esClient.search(request, NetworkEvent.class);
            return response.hits().total() != null ? response.hits().total().value() : 0;
        } catch (Exception e) {
            log.error("getTotalCount error: {}", e.getMessage());
            return 0;
        }
    }

    /**
     * Single event detail.
     */
    public NetworkEvent fetchEventById(String id) {
        try {
            var response = esClient.get(g -> g.index(indexName).id(id), NetworkEvent.class);
            if (response.found() && response.source() != null) {
                NetworkEvent event = response.source();
                event.setId(response.id());
                return event;
            }
            return null;
        } catch (IOException e) {
            log.error("fetchEventById error: {}", e.getMessage());
            return null;
        }
    }

    private List<NetworkEvent> executeSearch(SearchRequest request) throws IOException {
        SearchResponse<NetworkEvent> response = esClient.search(request, NetworkEvent.class);
        List<NetworkEvent> results = new ArrayList<>();
        for (Hit<NetworkEvent> hit : response.hits().hits()) {
            if (hit.source() != null) {
                NetworkEvent event = hit.source();
                event.setId(hit.id());
                results.add(event);
            }
        }
        return results;
    }
}
package com.notify.model;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class NetworkEvent {

    private String id;

    @JsonAlias("textk_event_name")
    private String eventName;

    @JsonAlias("textk_iccid")
    private String iccid;

    @JsonAlias("textk_session_id")
    private String sessionId;

    @JsonAlias("textk_sim_id")
    private String simId;

    @JsonAlias("textk_group_name")
    private String groupName;

    @JsonAlias("textk_company_name")
    private String companyName;

    @JsonAlias("bool_multi_sim")
    private Boolean multiSim;

    @JsonAlias("bool_recovery")
    private Boolean recovery;

    @JsonAlias("event_time")
    private String eventTime;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getEventName() { return eventName; }
    public void setEventName(String eventName) { this.eventName = eventName; }
    public String getIccid() { return iccid; }
    public void setIccid(String iccid) { this.iccid = iccid; }
    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }
    public String getSimId() { return simId; }
    public void setSimId(String simId) { this.simId = simId; }
    public String getGroupName() { return groupName; }
    public void setGroupName(String groupName) { this.groupName = groupName; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public Boolean getMultiSim() { return multiSim; }
    public void setMultiSim(Boolean multiSim) { this.multiSim = multiSim; }
    public Boolean getRecovery() { return recovery; }
    public void setRecovery(Boolean recovery) { this.recovery = recovery; }
    public String getEventTime() { return eventTime; }
    public void setEventTime(String eventTime) { this.eventTime = eventTime; }
}
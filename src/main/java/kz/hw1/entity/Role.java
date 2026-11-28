package kz.hw1.entity;

import java.util.List;

public enum Role {

  DISPATCHER("CALL_WRITE"),
  ADMIN("CALL_WRITE", "CALL_DELETE", "STATION_WRITE", "BRIGADE_WRITE", "TRUCK_WRITE");

  public final List<String> privileges;

  Role(String... privileges) {
    this.privileges = List.of(privileges);
  }

}

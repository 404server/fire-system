package kz.hw1.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OrderBy;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class FireCall {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String address;

  private String callerPhone;

  private String description;

  @Enumerated(EnumType.STRING)
  private CallStatus status = CallStatus.NEW;

  @ManyToMany(fetch = FetchType.EAGER)
  @JoinTable(name = "call_brigade",
      joinColumns = @JoinColumn(name = "call_id"),
      inverseJoinColumns = @JoinColumn(name = "brigade_id"))
  @OrderBy("id")
  private Set<Brigade> brigades = new HashSet<>();

  private Instant createdAt = Instant.now();

}

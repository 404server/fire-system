package kz.hw1.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import java.time.Instant;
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

  @ManyToOne
  private Brigade brigade;

  private Instant createdAt = Instant.now();

}

package kz.hw1.repository;

import java.util.List;
import kz.hw1.entity.Brigade;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BrigadeRepository extends JpaRepository<Brigade, Long> {

  List<Brigade> findByStationIdOrderById(long stationId);

}

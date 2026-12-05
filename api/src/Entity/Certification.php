<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/** Certification visée, avec l'historique des examens (blancs ou officiels) en JSON : une seule requête pour tout lire. */
#[ORM\Entity]
#[ORM\UniqueConstraint(name: 'uniq_certification_owner_code', fields: ['owner', 'code'])]
class Certification implements OwnedInterface
{
    public const STATUSES = ['planned', 'preparing', 'passed', 'failed'];
    public const ATTEMPT_KINDS = ['mock', 'official'];

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 10)]
    private string $status = 'planned';

    #[ORM\Column(type: Types::DATE_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $targetDate = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $notes = null;

    /** @var list<array{date: string, kind: string, score: int}> */
    #[ORM\Column(type: Types::JSON)]
    private array $attempts = [];

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $owner,
        #[ORM\Column(length: 40)]
        private string $code,
    ) {
    }

    public function getOwner(): User
    {
        return $this->owner;
    }

    public function update(string $status, ?\DateTimeImmutable $targetDate, ?string $notes): static
    {
        $this->status = $status;
        $this->targetDate = $targetDate;
        $this->notes = $notes ?: null;

        return $this;
    }

    public function addAttempt(\DateTimeImmutable $date, string $kind, int $score): static
    {
        $this->attempts[] = ['date' => $date->format('Y-m-d'), 'kind' => $kind, 'score' => $score];
        usort($this->attempts, static fn (array $a, array $b) => $a['date'] <=> $b['date']);

        return $this;
    }

    public function removeAttempt(int $index): static
    {
        unset($this->attempts[$index]);
        $this->attempts = array_values($this->attempts);

        return $this;
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'status' => $this->status,
            'targetDate' => $this->targetDate?->format('Y-m-d'),
            'notes' => $this->notes,
            'attempts' => $this->attempts,
        ];
    }
}

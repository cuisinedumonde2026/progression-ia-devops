<?php

namespace App\Dto;

use App\Entity\Certification;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class ExamAttemptRequest
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Date]
        public string $date = '',

        #[Assert\Choice(choices: Certification::ATTEMPT_KINDS)]
        public string $kind = 'mock',

        #[Assert\Range(min: 0, max: 100)]
        public int $score = 0,
    ) {
    }
}
